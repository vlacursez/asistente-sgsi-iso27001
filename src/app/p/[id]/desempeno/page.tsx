import Link from "next/link";
import { prisma } from "@/lib/db";
import { crearIndicador, crearMedicion, crearAuditoria, crearHallazgo, actualizarHallazgo, crearRevision } from "@/app/actions";
import { Campo, Sel, Eliminar } from "@/components/ui";
import { cumpleMeta, ultimaMedicion } from "@/lib/motor";

const TIPOS_H = ["No conformidad mayor", "No conformidad menor", "Observación", "Oportunidad de mejora"];

export default async function Desempeno({ params }: { params: { id: string } }) {
  const id = params.id;
  const [indicadores, auditorias, revisiones] = await Promise.all([
    prisma.indicador.findMany({ where: { proyectoId: id }, include: { mediciones: true }, orderBy: { nombre: "asc" } }),
    prisma.auditoria.findMany({ where: { proyectoId: id }, include: { hallazgos: true }, orderBy: { fecha: "desc" } }),
    prisma.revisionDireccion.findMany({ where: { proyectoId: id }, orderBy: { fecha: "desc" } }),
  ]);

  return (
    <>
      <h1>Cláusula 9: Evaluación del desempeño</h1>
      <p className="muted lead">Mida el SGSI, audítelo y presente los resultados a la dirección. También puede responder el <Link href={`/p/${id}/clausula/9`}>cuestionario de la cláusula 9</Link>. Las no conformidades se registran solas en la <Link href={`/p/${id}/mejora`}>cláusula 10</Link>.</p>

      <h2>Indicadores (9.1)</h2>
      <form className="card" action={crearIndicador.bind(null, id)}>
        <div className="row">
          <Campo id="i-nom" label="Indicador"><input id="i-nom" name="nombre" required placeholder="Ej.: Controles implementados" /></Campo>
          <Campo id="i-for" label="Cómo se calcula"><input id="i-for" name="formula" placeholder="Implementados ÷ aplicables × 100" /></Campo>
          <Campo id="i-met" label="Meta"><input id="i-met" name="meta" type="number" step="any" required /></Campo>
          <Campo id="i-uni" label="Unidad"><input id="i-uni" name="unidad" placeholder="%, horas, cantidad" /></Campo>
          <Campo id="i-mej" label="Es mejor un valor"><Sel id="i-mej" name="mejorEs" opts={["Mayor", "Menor"]} /></Campo>
          <Campo id="i-fr" label="Frecuencia"><Sel id="i-fr" name="frecuencia" opts={["Mensual", "Trimestral", "Semestral", "Anual"]} /></Campo>
          <Campo id="i-res" label="Responsable"><input id="i-res" name="responsable" /></Campo>
        </div>
        <button type="submit">Agregar indicador</button>
      </form>
      {indicadores.length === 0 ? <div className="empty">Aún no hay indicadores. Defina qué va a medir y con qué meta.</div> : indicadores.map((ind) => {
        const ult = ultimaMedicion(ind.mediciones);
        const ok = ult ? cumpleMeta(ult.valor, ind.meta, ind.mejorEs) : null;
        const hist = [...ind.mediciones].sort((a, b) => b.periodo.localeCompare(a.periodo)).slice(0, 6);
        return (
          <div className="card" key={ind.id}>
            <div className="tools">
              <h3 style={{ margin: 0 }}>{ind.nombre}</h3>
              {ok === null ? <span className="badge b-warn">Sin medición</span> : ok ? <span className="badge b-ok">Cumple la meta</span> : <span className="badge b-bad">No cumple la meta</span>}
            </div>
            <p className="muted">Meta: {ind.mejorEs === "Menor" ? "máximo" : "mínimo"} {ind.meta} {ind.unidad} · {ind.frecuencia}{ind.responsable && ` · ${ind.responsable}`}{ind.formula && ` · ${ind.formula}`}</p>
            {hist.length > 0 && <p>{hist.map((m) => <span className="chip" key={m.id}>{m.periodo}: {m.valor}</span>)}</p>}
            <form action={crearMedicion.bind(null, id, ind.id)} className="row">
              <Campo id={`p-${ind.id}`} label="Periodo"><input id={`p-${ind.id}`} name="periodo" type="month" required /></Campo>
              <Campo id={`v-${ind.id}`} label="Valor medido"><input id={`v-${ind.id}`} name="valor" type="number" step="any" required /></Campo>
              <div><button type="submit">Registrar medición</button></div>
            </form>
            <Eliminar proyectoId={id} modelo="indicador" id={ind.id} />
          </div>
        );
      })}

      <h2>Auditoría interna (9.2)</h2>
      <form className="card" action={crearAuditoria.bind(null, id)}>
        <div className="row">
          <Campo id="u-nom" label="Auditoría"><input id="u-nom" name="nombre" required placeholder="Ej.: Auditoría interna 2026" /></Campo>
          <Campo id="u-alc" label="Alcance y criterios"><input id="u-alc" name="alcance" placeholder="Cláusulas 4 a 10 y SoA" /></Campo>
          <Campo id="u-fec" label="Fecha"><input id="u-fec" name="fecha" type="date" /></Campo>
          <Campo id="u-aud" label="Auditor"><input id="u-aud" name="auditor" /></Campo>
          <Campo id="u-est" label="Estado"><Sel id="u-est" name="estado" opts={["Programada", "En curso", "Cerrada"]} /></Campo>
        </div>
        <button type="submit">Agregar auditoría</button>
      </form>
      {auditorias.length === 0 ? <div className="empty">Aún no hay auditorías programadas.</div> : auditorias.map((a) => (
        <div className="card" key={a.id}>
          <h3>{a.nombre} <span className="chip">{a.estado}</span></h3>
          <p className="muted">{a.fecha} · {a.auditor} · {a.alcance}</p>
          {a.hallazgos.length === 0 ? <p className="muted">Sin hallazgos registrados.</p> : (
            <div className="tablewrap"><table>
              <thead><tr><th>Tipo</th><th>Requisito</th><th>Descripción</th><th>Estado</th></tr></thead>
              <tbody>{a.hallazgos.map((h) => (
                <tr key={h.id}><td>{h.tipo}</td><td>{h.requisito}</td><td>{h.descripcion}</td>
                  <td>
                    <form action={actualizarHallazgo.bind(null, id, h.id)} className="tools">
                      <select aria-label="Estado del hallazgo" name="estado" defaultValue={h.estado} style={{ width: "auto" }}><option>Abierto</option><option>Cerrado</option></select>
                      <button type="submit" style={{ marginTop: 0 }}>Guardar</button>
                    </form>
                  </td></tr>))}</tbody>
            </table></div>
          )}
          <form action={crearHallazgo.bind(null, id, a.id)}>
            <div className="row">
              <Campo id={`ht-${a.id}`} label="Tipo de hallazgo"><Sel id={`ht-${a.id}`} name="tipo" opts={TIPOS_H} /></Campo>
              <Campo id={`hr-${a.id}`} label="Requisito"><input id={`hr-${a.id}`} name="requisito" placeholder="Ej.: 7.2 o A.5.15" /></Campo>
            </div>
            <Campo id={`hd-${a.id}`} label="Descripción del hallazgo"><input id={`hd-${a.id}`} name="descripcion" required /></Campo>
            <button type="submit">Registrar hallazgo</button>
          </form>
          <Eliminar proyectoId={id} modelo="auditoria" id={a.id} />
        </div>
      ))}

      <h2>Revisión por la dirección (9.3)</h2>
      <form className="card" action={crearRevision.bind(null, id)}>
        <div className="row">
          <Campo id="r-fec" label="Fecha"><input id="r-fec" name="fecha" type="date" required /></Campo>
          <Campo id="r-par" label="Participantes"><input id="r-par" name="participantes" /></Campo>
        </div>
        <Campo id="r-ent" label="Entradas revisadas (indicadores, auditorías, riesgos, cambios)"><textarea id="r-ent" name="entradas" /></Campo>
        <Campo id="r-dec" label="Decisiones y acuerdos"><textarea id="r-dec" name="decisiones" /></Campo>
        <button type="submit">Registrar revisión</button>
      </form>
      {revisiones.length === 0 ? <div className="empty">Aún no hay revisiones por la dirección.</div> : revisiones.map((r) => (
        <div className="card" key={r.id}>
          <h3>{r.fecha}</h3>
          <p className="muted">Participantes: {r.participantes}</p>
          <p><b>Entradas:</b> {r.entradas}</p>
          <p><b>Decisiones:</b> {r.decisiones}</p>
          <Eliminar proyectoId={id} modelo="revisionDireccion" id={r.id} />
        </div>
      ))}
    </>
  );
}
