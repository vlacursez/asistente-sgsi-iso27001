import Link from "next/link";
import { prisma } from "@/lib/db";
import { crearNC, actualizarNC, crearMejora, actualizarMejora } from "@/app/actions";
import { Campo, Sel, Eliminar } from "@/components/ui";

const ESTADOS_NC = ["Abierta", "Acción en curso", "En verificación", "Cerrada"];

export default async function Mejora({ params }: { params: { id: string } }) {
  const id = params.id;
  const [ncs, mejoras] = await Promise.all([
    prisma.noConformidad.findMany({ where: { proyectoId: id }, orderBy: [{ estado: "asc" }, { fechaDeteccion: "desc" }] }),
    prisma.mejora.findMany({ where: { proyectoId: id }, orderBy: { descripcion: "asc" } }),
  ]);
  const abiertas = ncs.filter((n) => n.estado !== "Cerrada");
  const sinCausa = abiertas.filter((n) => !n.causaRaiz).length;
  const enVerif = ncs.filter((n) => n.estado === "En verificación").length;
  const eficaces = ncs.filter((n) => n.estado === "Cerrada" && n.eficaz === "Sí").length;

  return (
    <>
      <h1>Cláusula 10: Mejora</h1>
      <p className="muted lead">Trate cada no conformidad hasta comprobar que la acción funcionó. También puede responder el <Link href={`/p/${id}/clausula/10`}>cuestionario de la cláusula 10</Link>. La acción correctiva aparece también en el <Link href={`/p/${id}/plan`}>Plan de acción</Link>.</p>

      <div className="grid">
        <div className="card kpi"><b>{abiertas.length}</b><span>no conformidades abiertas</span></div>
        <div className="card kpi"><b>{sinCausa}</b><span>abiertas sin causa raíz</span></div>
        <div className="card kpi"><b>{enVerif}</b><span>pendientes de verificar eficacia</span></div>
        <div className="card kpi"><b>{eficaces}</b><span>cerradas con acción eficaz</span></div>
      </div>

      <h2>No conformidades y acciones correctivas (10.2)</h2>
      <form className="card" action={crearNC.bind(null, id)}>
        <p className="muted">Las no conformidades de auditoría llegan solas. Registre aquí las que vengan de incidentes, de la revisión por la dirección o de clientes.</p>
        <div className="row">
          <Campo id="nc-ori" label="Origen"><Sel id="nc-ori" name="origen" opts={["Incidente de seguridad", "Revisión por la dirección", "Cliente o tercero", "Otro"]} /></Campo>
          <Campo id="nc-req" label="Requisito"><input id="nc-req" name="requisito" placeholder="Ej.: 7.2 o A.5.15" /></Campo>
          <Campo id="nc-fec" label="Fecha de detección"><input id="nc-fec" name="fechaDeteccion" type="date" /></Campo>
        </div>
        <Campo id="nc-des" label="Qué incumplimiento se detectó"><input id="nc-des" name="descripcion" required /></Campo>
        <Campo id="nc-cor" label="Corrección inmediata (qué se hizo para contener el problema)"><input id="nc-cor" name="correccion" /></Campo>
        <button type="submit">Registrar no conformidad</button>
      </form>

      {ncs.length === 0 ? <div className="empty">Aún no hay no conformidades registradas.</div> : ncs.map((n) => (
        <div className="card" key={n.id}>
          <div className="tools">
            <h3 style={{ margin: 0 }}>{n.descripcion}</h3>
            <span className={`badge ${n.estado === "Cerrada" ? "b-ok" : n.estado === "Abierta" ? "b-bad" : "b-warn"}`}>{n.estado}</span>
          </div>
          <p className="muted">{n.origen}{n.requisito && ` · requisito ${n.requisito}`}{n.fechaDeteccion && ` · detectada el ${n.fechaDeteccion}`}</p>
          <form action={actualizarNC.bind(null, id, n.id)}>
            <Campo id={`co-${n.id}`} label="Corrección inmediata"><input id={`co-${n.id}`} name="correccion" defaultValue={n.correccion} /></Campo>
            <Campo id={`ca-${n.id}`} label="Causa raíz (pregúntese «¿por qué?» hasta llegar al origen)"><textarea id={`ca-${n.id}`} name="causaRaiz" defaultValue={n.causaRaiz} /></Campo>
            <Campo id={`ac-${n.id}`} label="Acción correctiva (elimina la causa)"><input id={`ac-${n.id}`} name="accionCorrectiva" defaultValue={n.accionCorrectiva} /></Campo>
            <div className="row">
              <Campo id={`re-${n.id}`} label="Responsable"><input id={`re-${n.id}`} name="responsable" defaultValue={n.responsable} /></Campo>
              <Campo id={`fe-${n.id}`} label="Fecha límite"><input id={`fe-${n.id}`} name="fechaLimite" type="date" defaultValue={n.fechaLimite} /></Campo>
            </div>
            <Campo id={`ve-${n.id}`} label="Verificación de eficacia (cómo comprobó que funcionó)"><textarea id={`ve-${n.id}`} name="verificacion" defaultValue={n.verificacion} /></Campo>
            <div className="row">
              <Campo id={`ef-${n.id}`} label="¿La acción fue eficaz?"><Sel id={`ef-${n.id}`} name="eficaz" opts={["", "Sí", "No"]} def={n.eficaz} /></Campo>
              <Campo id={`es-${n.id}`} label="Estado"><Sel id={`es-${n.id}`} name="estado" opts={ESTADOS_NC} def={n.estado} /></Campo>
            </div>
            <p className="why">Para cerrar se necesitan causa raíz, acción correctiva y una verificación con resultado eficaz. Si la acción no fue eficaz, la no conformidad se reabre.</p>
            <button type="submit">Guardar</button>
          </form>
          <Eliminar proyectoId={id} modelo="noConformidad" id={n.id} />
        </div>
      ))}

      <h2>Mejora continua (10.1)</h2>
      <form className="card" action={crearMejora.bind(null, id)}>
        <Campo id="mj-des" label="Oportunidad de mejora"><input id="mj-des" name="descripcion" required placeholder="Ej.: Automatizar la revisión trimestral de accesos" /></Campo>
        <div className="row">
          <Campo id="mj-ori" label="De dónde surge"><input id="mj-ori" name="origen" placeholder="Auditoría, indicador, revisión..." /></Campo>
          <Campo id="mj-ben" label="Beneficio esperado"><input id="mj-ben" name="beneficio" /></Campo>
          <Campo id="mj-res" label="Responsable"><input id="mj-res" name="responsable" /></Campo>
        </div>
        <button type="submit">Agregar mejora</button>
      </form>
      {mejoras.length === 0 ? <div className="empty">Aún no hay mejoras registradas.</div> : (
        <div className="card tablewrap"><table>
          <thead><tr><th>Mejora</th><th>Origen</th><th>Beneficio</th><th>Responsable</th><th>Estado</th><th></th></tr></thead>
          <tbody>{mejoras.map((m) => (
            <tr key={m.id}><td>{m.descripcion}</td><td>{m.origen}</td><td>{m.beneficio}</td><td>{m.responsable}</td>
              <td>
                <form action={actualizarMejora.bind(null, id, m.id)} className="tools">
                  <select aria-label="Estado de la mejora" name="estado" defaultValue={m.estado} style={{ width: "auto" }}>
                    {["Propuesta", "Aprobada", "Implementada"].map((e) => <option key={e}>{e}</option>)}
                  </select>
                  <button type="submit" style={{ marginTop: 0 }}>Guardar</button>
                </form>
              </td>
              <td><Eliminar proyectoId={id} modelo="mejora" id={m.id} /></td></tr>))}</tbody>
        </table></div>
      )}
    </>
  );
}
