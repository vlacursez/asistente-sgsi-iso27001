import { prisma } from "@/lib/db";
import { cumpleMeta, estadoClausula, hoyISO, ultimaMedicion } from "@/lib/motor";

export default async function Resumen({ params }: { params: { id: string } }) {
  const id = params.id;
  const [clausulas, respuestas, activos, riesgos, soa, planes, hallazgos, indicadores, evidencias, ncAbiertas] = await Promise.all([
    prisma.clausula.findMany({ include: { preguntas: { select: { id: true } } }, orderBy: { numero: "asc" } }),
    prisma.respuesta.findMany({ where: { proyectoId: id } }),
    prisma.activo.count({ where: { proyectoId: id } }),
    prisma.riesgo.findMany({ where: { proyectoId: id } }),
    prisma.entradaSoA.findMany({ where: { proyectoId: id } }),
    prisma.planAccion.findMany({ where: { proyectoId: id } }),
    prisma.hallazgo.findMany({ where: { auditoria: { proyectoId: id }, estado: "Abierto" } }),
    prisma.indicador.findMany({ where: { proyectoId: id }, include: { mediciones: true } }),
    prisma.evidencia.count({ where: { proyectoId: id } }),
    prisma.noConformidad.count({ where: { proyectoId: id, estado: { not: "Cerrada" } } }),
  ]);
  const aplicables = soa.filter((e) => e.aplicable);
  const implementados = aplicables.filter((e) => e.estado === "Implementado").length;
  const sinJustificar = soa.filter((e) => !e.aplicable && !e.justificacion).length;
  const altos = riesgos.filter((r) => r.nivel > 9).length;
  const pctSoA = aplicables.length ? Math.round((implementados / aplicables.length) * 100) : 0;
  const hoy = hoyISO();
  const abiertas = planes.filter((a) => a.estado !== "Completada");
  const vencidas = abiertas.filter((a) => a.fechaLimite && a.fechaLimite < hoy).length;
  const fueraMeta = indicadores.filter((i) => {
    const u = ultimaMedicion(i.mediciones);
    return u && !cumpleMeta(u.valor, i.meta, i.mejorEs);
  }).length;
  const filas = clausulas.map((c) => {
    const ids = new Set(c.preguntas.map((q) => q.id));
    return { c, ...estadoClausula(c.preguntas.length, respuestas.filter((r) => ids.has(r.preguntaId))) };
  });
  const base = `/p/${id}`;

  return (
    <>
      <h1>Resumen y brechas</h1>
      <div className="grid">
        <div className="card kpi"><b>{activos}</b><span>activos registrados</span></div>
        <div className="card kpi"><b>{riesgos.length}</b><span>riesgos evaluados ({altos} altos o críticos)</span></div>
        <div className="card kpi"><b>{pctSoA}%</b><span>controles aplicables implementados</span></div>
        <div className="card kpi"><b>{sinJustificar}</b><span>exclusiones sin justificar en la SoA</span></div>
        <div className="card kpi"><b>{abiertas.length}</b><span>acciones abiertas ({vencidas} vencidas)</span></div>
        <div className="card kpi"><b>{hallazgos.length}</b><span>hallazgos de auditoría abiertos</span></div>
        <div className="card kpi"><b>{fueraMeta}</b><span>indicadores fuera de meta</span></div>
        <div className="card kpi"><b>{evidencias}</b><span>evidencias registradas</span></div>
        <div className="card kpi"><b>{ncAbiertas}</b><span>no conformidades abiertas</span></div>
      </div>

      <div className="card">
        <h2>Avance por cláusula</h2>
        <div className="tablewrap"><table>
          <thead><tr><th>Cláusula</th><th>Estado</th><th>Completitud</th><th>Respuestas</th></tr></thead>
          <tbody>{filas.map(({ c, estado, pct, completadas }) => (
            <tr key={c.numero}>
              <td><a href={`${base}/clausula/${c.numero}`}>{c.numero}. {c.titulo}</a></td>
              <td>{estado}</td>
              <td><div className="bar" role="img" aria-label={`${pct}% completado`}><i style={{ width: `${pct}%` }} /></div></td>
              <td>{completadas} de {c.preguntas.length}</td>
            </tr>))}
          </tbody>
        </table></div>
      </div>

      <div className="card">
        <h2>Exportar</h2>
        <p className="muted">Descargue lo capturado hasta ahora.</p>
        <a className="chip" href={`/api/p/${id}/export?tipo=soa`}>SoA (CSV)</a>
        <a className="chip" href={`/api/p/${id}/export?tipo=riesgos`}>Matriz de riesgos (CSV)</a>
        <a className="chip" href={`/api/p/${id}/export?tipo=plan`}>Plan de acción (CSV)</a>
        <a className="chip" href={`/api/p/${id}/export?tipo=evidencias`}>Evidencias (CSV)</a>
        <a className="chip" href={`/api/p/${id}/export?tipo=nc`}>No conformidades (CSV)</a>
        <a className="chip" href={`/api/p/${id}/export?tipo=json`}>Proyecto completo (JSON)</a>
      </div>
    </>
  );
}
