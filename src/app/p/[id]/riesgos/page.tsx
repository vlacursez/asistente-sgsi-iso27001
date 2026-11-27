import Link from "next/link";
import { prisma } from "@/lib/db";
import { crearRiesgo } from "@/app/actions";
import { nivelRiesgo } from "@/lib/motor";

export default async function Riesgos({ params }: { params: { id: string } }) {
  const [activos, amenazas, riesgos] = await Promise.all([
    prisma.activo.findMany({ where: { proyectoId: params.id }, orderBy: { nombre: "asc" } }),
    prisma.amenaza.findMany({ orderBy: { nombre: "asc" } }),
    prisma.riesgo.findMany({
      where: { proyectoId: params.id },
      include: { activo: true, amenaza: true, controles: { include: { control: true } } },
      orderBy: { nivel: "desc" },
    }),
  ]);
  const escala = [1, 2, 3, 4, 5];
  return (
    <>
      <h1>Riesgos y controles</h1>
      <p className="muted">Elija un activo y una amenaza. La aplicación sugiere los controles del Anexo A y explica por qué aplican.</p>

      {activos.length === 0 ? (
        <div className="empty">Primero registre al menos un activo en <Link href={`/p/${params.id}/activos`}>Activos de información</Link>.</div>
      ) : (
        <form className="card" action={crearRiesgo.bind(null, params.id)}>
          <h2>Evaluar un riesgo</h2>
          <div className="row">
            <div><label htmlFor="activoId">Activo</label><select id="activoId" name="activoId">{activos.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}</select></div>
            <div><label htmlFor="amenazaId">Amenaza</label><select id="amenazaId" name="amenazaId">{amenazas.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}</select></div>
          </div>
          <label htmlFor="vulnerabilidad">Vulnerabilidad (qué debilidad permite que ocurra)</label>
          <input id="vulnerabilidad" name="vulnerabilidad" placeholder="Ej.: no hay doble factor en el acceso remoto" />
          <div className="row">
            <div><label htmlFor="impacto">Impacto (1 a 5)</label><select id="impacto" name="impacto" defaultValue="3">{escala.map((e) => <option key={e}>{e}</option>)}</select></div>
            <div><label htmlFor="probabilidad">Probabilidad (1 a 5)</label><select id="probabilidad" name="probabilidad" defaultValue="3">{escala.map((e) => <option key={e}>{e}</option>)}</select></div>
            <div><label htmlFor="decision">Decisión</label><select id="decision" name="decision">{["Mitigar", "Aceptar", "Transferir", "Evitar"].map((e) => <option key={e}>{e}</option>)}</select></div>
          </div>
          <button type="submit">Evaluar y sugerir controles</button>
        </form>
      )}

      {riesgos.length === 0 ? (
        <div className="empty">Aún no hay riesgos evaluados.</div>
      ) : (
        riesgos.map((r) => {
          const { etiqueta } = nivelRiesgo(r.impacto, r.probabilidad);
          return (
            <div className="card" key={r.id}>
              <h3>{r.amenaza.nombre} en «{r.activo.nombre}»</h3>
              <p className="muted">
                Impacto {r.impacto} × probabilidad {r.probabilidad} = {r.nivel}.{" "}
                Nivel: <b className={`n-${etiqueta}`}>{etiqueta}</b>. Decisión: {r.decision}.
                {r.vulnerabilidad && ` Vulnerabilidad: ${r.vulnerabilidad}`}
              </p>
              <details>
                <summary>{r.controles.length} controles sugeridos y por qué aplican</summary>
                <table><tbody>{r.controles.map((c) => (
                  <tr key={c.controlCodigo}><td><b>{c.controlCodigo}</b> {c.control.nombre}</td><td className="why">{c.porque}</td></tr>
                ))}</tbody></table>
              </details>
            </div>
          );
        })
      )}
    </>
  );
}
