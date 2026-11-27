import Link from "next/link";
import { prisma } from "@/lib/db";
import { crearControlOperacional } from "@/app/actions";
import { Campo, Sel, Eliminar } from "@/components/ui";

export default async function Operacion({ params }: { params: { id: string } }) {
  const id = params.id;
  const [ctl, riesgos, planes] = await Promise.all([
    prisma.controlOperacional.findMany({ where: { proyectoId: id }, orderBy: { proceso: "asc" } }),
    prisma.riesgo.findMany({ where: { proyectoId: id, nivel: { gt: 9 }, decision: "Mitigar" }, include: { activo: true, amenaza: true } }),
    prisma.planAccion.findMany({ where: { proyectoId: id, riesgoId: { not: null } }, select: { riesgoId: true } }),
  ]);
  const conPlan = new Set(planes.map((p) => p.riesgoId));
  const pendientes = riesgos.filter((r) => !conPlan.has(r.id));
  const desviaciones = ctl.filter((c) => c.estado === "Con desviación").length;

  return (
    <>
      <h1>Cláusula 8: Operación</h1>
      <p className="muted lead">Planifique y controle los procesos que sostienen el SGSI. También puede responder el <Link href={`/p/${id}/clausula/8`}>cuestionario de la cláusula 8</Link>.</p>

      <div className="grid">
        <div className="card kpi"><b>{ctl.length}</b><span>controles operacionales ({desviaciones} con desviación)</span></div>
        <div className="card kpi"><b>{pendientes.length}</b><span>riesgos altos o críticos sin acción en el plan</span></div>
      </div>

      <h2>Riesgos operativos pendientes de tratamiento (8.2 y 8.3)</h2>
      {pendientes.length === 0 ? (
        <div className="empty">No hay riesgos altos o críticos pendientes de tratamiento.</div>
      ) : (
        <div className="card">
          <p className="muted">Cada riesgo alto o crítico a mitigar necesita al menos una acción. Créelas desde el <Link href={`/p/${id}/plan`}>Plan de acción</Link>.</p>
          <ul>{pendientes.map((r) => <li key={r.id}>{r.amenaza.nombre} en «{r.activo.nombre}» (nivel {r.nivel})</li>)}</ul>
        </div>
      )}

      <h2>Planificación y control operacional (8.1)</h2>
      <form className="card" action={crearControlOperacional.bind(null, id)}>
        <div className="row">
          <Campo id="o-pro" label="Proceso"><input id="o-pro" name="proceso" required placeholder="Ej.: Gestión de accesos" /></Campo>
          <Campo id="o-act" label="Actividad de control"><input id="o-act" name="actividad" required placeholder="Ej.: Revisión trimestral de permisos" /></Campo>
          <Campo id="o-res" label="Responsable"><input id="o-res" name="responsable" /></Campo>
          <Campo id="o-fr" label="Frecuencia"><Sel id="o-fr" name="frecuencia" opts={["Diaria", "Semanal", "Mensual", "Trimestral", "Anual", "Por evento"]} def="Mensual" /></Campo>
          <Campo id="o-est" label="Estado"><Sel id="o-est" name="estado" opts={["Planificado", "En operación", "Con desviación"]} /></Campo>
        </div>
        <button type="submit">Agregar control operacional</button>
      </form>
      {ctl.length === 0 ? <div className="empty">Aún no hay controles operacionales. Registre las actividades que mantienen los controles funcionando.</div> : (
        <div className="card tablewrap"><table>
          <thead><tr><th>Proceso</th><th>Actividad</th><th>Responsable</th><th>Frecuencia</th><th>Estado</th><th></th></tr></thead>
          <tbody>{ctl.map((c) => (
            <tr key={c.id}><td>{c.proceso}</td><td>{c.actividad}</td><td>{c.responsable}</td><td>{c.frecuencia}</td>
              <td><span className={`badge ${c.estado === "En operación" ? "b-ok" : c.estado === "Con desviación" ? "b-bad" : "b-warn"}`}>{c.estado}</span></td>
              <td><Eliminar proyectoId={id} modelo="controlOperacional" id={c.id} /></td></tr>))}</tbody>
        </table></div>
      )}
    </>
  );
}
