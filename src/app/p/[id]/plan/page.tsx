import { prisma } from "@/lib/db";
import { crearAccion, crearAccionDesdeRiesgo, actualizarAccion } from "@/app/actions";
import { Campo, Sel, Eliminar } from "@/components/ui";
import { hoyISO } from "@/lib/motor";

const ESTADOS = ["Pendiente", "En curso", "Completada"];

export default async function Plan({ params }: { params: { id: string } }) {
  const id = params.id;
  const [acciones, riesgos] = await Promise.all([
    prisma.planAccion.findMany({ where: { proyectoId: id } }),
    prisma.riesgo.findMany({ where: { proyectoId: id, nivel: { gt: 9 }, decision: "Mitigar" }, include: { activo: true, amenaza: true } }),
  ]);
  const conPlan = new Set(acciones.map((a) => a.riesgoId).filter(Boolean));
  const sinPlan = riesgos.filter((r) => !conPlan.has(r.id));
  const hoy = hoyISO();
  const vencida = (a: { estado: string; fechaLimite: string }) => a.estado !== "Completada" && a.fechaLimite !== "" && a.fechaLimite < hoy;
  const ordenadas = [...acciones].sort((a, b) =>
    Number(a.estado === "Completada") - Number(b.estado === "Completada") || (a.fechaLimite || "9999").localeCompare(b.fechaLimite || "9999"));
  const abiertas = acciones.filter((a) => a.estado !== "Completada").length;

  return (
    <>
      <h1>Plan de acción</h1>
      <p className="muted lead">Todas las acciones del SGSI en un solo lugar: tratamiento de riesgos, hallazgos de auditoría y mejoras. Cada acción necesita responsable y fecha.</p>

      <div className="grid">
        <div className="card kpi"><b>{abiertas}</b><span>acciones abiertas</span></div>
        <div className="card kpi"><b>{acciones.filter(vencida).length}</b><span>acciones vencidas</span></div>
        <div className="card kpi"><b>{acciones.filter((a) => a.estado === "Completada").length}</b><span>acciones completadas</span></div>
      </div>

      {sinPlan.length > 0 && (
        <div className="card">
          <h2>Riesgos altos o críticos sin acción</h2>
          {sinPlan.map((r) => (
            <form key={r.id} action={crearAccionDesdeRiesgo.bind(null, id, r.id)} className="tools" style={{ marginBottom: ".4rem" }}>
              <span>{r.amenaza.nombre} en «{r.activo.nombre}» (nivel {r.nivel})</span>
              <button type="submit" style={{ marginTop: 0 }}>Crear acción</button>
            </form>
          ))}
        </div>
      )}

      <form className="card" action={crearAccion.bind(null, id)}>
        <h2>Nueva acción</h2>
        <Campo id="n-acc" label="Acción"><input id="n-acc" name="accion" required /></Campo>
        <div className="row">
          <Campo id="n-res" label="Responsable"><input id="n-res" name="responsable" /></Campo>
          <Campo id="n-fec" label="Fecha límite"><input id="n-fec" name="fechaLimite" type="date" /></Campo>
          <Campo id="n-ori" label="Origen"><Sel id="n-ori" name="origen" opts={["Manual", "Brecha de cláusula", "Mejora"]} /></Campo>
        </div>
        <button type="submit">Agregar acción</button>
      </form>

      {ordenadas.length === 0 ? <div className="empty">Aún no hay acciones en el plan.</div> : ordenadas.map((a) => (
        <div className="card" key={a.id}>
          <div className="tools">
            <span className="chip">{a.origen}</span>
            {vencida(a) && <span className="badge b-bad">Vencida</span>}
            {a.estado === "Completada" && <span className="badge b-ok">Completada</span>}
          </div>
          <form action={actualizarAccion.bind(null, id, a.id)}>
            <Campo id={`a-${a.id}`} label="Acción"><input id={`a-${a.id}`} name="accion" defaultValue={a.accion} required /></Campo>
            <div className="row">
              <Campo id={`r-${a.id}`} label="Responsable"><input id={`r-${a.id}`} name="responsable" defaultValue={a.responsable} /></Campo>
              <Campo id={`f-${a.id}`} label="Fecha límite"><input id={`f-${a.id}`} name="fechaLimite" type="date" defaultValue={a.fechaLimite} /></Campo>
              <Campo id={`e-${a.id}`} label="Estado"><Sel id={`e-${a.id}`} name="estado" opts={ESTADOS} def={a.estado} /></Campo>
            </div>
            <div className="tools"><button type="submit">Guardar</button></div>
          </form>
          <Eliminar proyectoId={id} modelo="planAccion" id={a.id} />
        </div>
      ))}
    </>
  );
}
