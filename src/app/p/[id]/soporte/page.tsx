import Link from "next/link";
import { prisma } from "@/lib/db";
import { crearCompetencia, crearCapacitacion, crearComunicacion } from "@/app/actions";
import { Campo, Sel, Eliminar } from "@/components/ui";

export default async function Soporte({ params }: { params: { id: string } }) {
  const id = params.id;
  const [comp, cap, com] = await Promise.all([
    prisma.competencia.findMany({ where: { proyectoId: id }, orderBy: { rol: "asc" } }),
    prisma.capacitacion.findMany({ where: { proyectoId: id }, orderBy: { fecha: "desc" } }),
    prisma.comunicacion.findMany({ where: { proyectoId: id }, orderBy: { asunto: "asc" } }),
  ]);
  const brechas = comp.filter((c) => c.estado !== "Cubierta").length;
  const asistentes = cap.reduce((a, c) => a + c.participantes, 0);

  return (
    <>
      <h1>Cláusula 7: Soporte</h1>
      <p className="muted lead">Competencias, concienciación y comunicación. Los documentos y registros se cargan en <Link href={`/p/${id}/evidencias`}>Evidencias</Link>. También puede responder el <Link href={`/p/${id}/clausula/7`}>cuestionario de la cláusula 7</Link>.</p>

      <div className="grid">
        <div className="card kpi"><b>{comp.length}</b><span>competencias definidas ({brechas} con brecha o en formación)</span></div>
        <div className="card kpi"><b>{cap.length}</b><span>actividades de capacitación</span></div>
        <div className="card kpi"><b>{asistentes}</b><span>participaciones registradas</span></div>
        <div className="card kpi"><b>{com.length}</b><span>comunicaciones planificadas</span></div>
      </div>

      <h2>Competencias (7.2)</h2>
      <form className="card" action={crearCompetencia.bind(null, id)}>
        <div className="row">
          <Campo id="c-rol" label="Rol"><input id="c-rol" name="rol" required placeholder="Ej.: Administrador de redes" /></Campo>
          <Campo id="c-comp" label="Competencia necesaria"><input id="c-comp" name="competencia" required placeholder="Ej.: Hardening de equipos de red" /></Campo>
          <Campo id="c-per" label="Persona"><input id="c-per" name="persona" /></Campo>
          <Campo id="c-est" label="Estado"><Sel id="c-est" name="estado" opts={["Cubierta", "Brecha de competencia", "En formación"]} /></Campo>
        </div>
        <Campo id="c-ev" label="Evidencia (certificado, experiencia, formación)"><input id="c-ev" name="evidencia" /></Campo>
        <button type="submit">Agregar competencia</button>
      </form>
      {comp.length === 0 ? <div className="empty">Aún no hay competencias definidas.</div> : (
        <div className="card tablewrap"><table>
          <thead><tr><th>Rol</th><th>Competencia</th><th>Persona</th><th>Estado</th><th>Evidencia</th><th></th></tr></thead>
          <tbody>{comp.map((c) => (
            <tr key={c.id}><td>{c.rol}</td><td>{c.competencia}</td><td>{c.persona}</td>
              <td><span className={`badge ${c.estado === "Cubierta" ? "b-ok" : "b-warn"}`}>{c.estado}</span></td>
              <td>{c.evidencia}</td><td><Eliminar proyectoId={id} modelo="competencia" id={c.id} /></td></tr>))}</tbody>
        </table></div>
      )}

      <h2>Concienciación y capacitación (7.3)</h2>
      <form className="card" action={crearCapacitacion.bind(null, id)}>
        <div className="row">
          <Campo id="k-tema" label="Tema"><input id="k-tema" name="tema" required placeholder="Ej.: Reconocer correos de phishing" /></Campo>
          <Campo id="k-tipo" label="Tipo"><Sel id="k-tipo" name="tipo" opts={["Concienciación", "Formación", "Simulacro"]} /></Campo>
          <Campo id="k-fecha" label="Fecha"><input id="k-fecha" name="fecha" type="date" /></Campo>
          <Campo id="k-part" label="Participantes"><input id="k-part" name="participantes" type="number" min={0} defaultValue={0} /></Campo>
        </div>
        <button type="submit">Agregar actividad</button>
      </form>
      {cap.length === 0 ? <div className="empty">Aún no hay actividades de capacitación.</div> : (
        <div className="card tablewrap"><table>
          <thead><tr><th>Fecha</th><th>Tema</th><th>Tipo</th><th>Participantes</th><th></th></tr></thead>
          <tbody>{cap.map((c) => (
            <tr key={c.id}><td>{c.fecha}</td><td>{c.tema}</td><td>{c.tipo}</td><td>{c.participantes}</td>
              <td><Eliminar proyectoId={id} modelo="capacitacion" id={c.id} /></td></tr>))}</tbody>
        </table></div>
      )}

      <h2>Comunicación (7.4)</h2>
      <form className="card" action={crearComunicacion.bind(null, id)}>
        <div className="row">
          <Campo id="m-as" label="Qué se comunica"><input id="m-as" name="asunto" required placeholder="Ej.: Política de seguridad vigente" /></Campo>
          <Campo id="m-tipo" label="Tipo"><Sel id="m-tipo" name="tipo" opts={["Interna", "Externa"]} /></Campo>
          <Campo id="m-aud" label="A quién"><input id="m-aud" name="audiencia" /></Campo>
          <Campo id="m-med" label="Medio"><input id="m-med" name="medio" placeholder="Correo, intranet, reunión" /></Campo>
          <Campo id="m-res" label="Responsable"><input id="m-res" name="responsable" /></Campo>
          <Campo id="m-fr" label="Cuándo o con qué frecuencia"><input id="m-fr" name="frecuencia" /></Campo>
        </div>
        <button type="submit">Agregar comunicación</button>
      </form>
      {com.length === 0 ? <div className="empty">Aún no hay comunicaciones planificadas.</div> : (
        <div className="card tablewrap"><table>
          <thead><tr><th>Asunto</th><th>Tipo</th><th>Audiencia</th><th>Medio</th><th>Responsable</th><th>Frecuencia</th><th></th></tr></thead>
          <tbody>{com.map((c) => (
            <tr key={c.id}><td>{c.asunto}</td><td>{c.tipo}</td><td>{c.audiencia}</td><td>{c.medio}</td><td>{c.responsable}</td><td>{c.frecuencia}</td>
              <td><Eliminar proyectoId={id} modelo="comunicacion" id={c.id} /></td></tr>))}</tbody>
        </table></div>
      )}
    </>
  );
}
