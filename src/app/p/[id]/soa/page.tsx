import { prisma } from "@/lib/db";
import { actualizarSoA } from "@/app/actions";

const ESTADOS = ["No implementado", "Parcial", "Implementado"];

export default async function SoA({ params }: { params: { id: string } }) {
  const soa = await prisma.entradaSoA.findMany({ where: { proyectoId: params.id }, include: { control: true }, orderBy: { controlCodigo: "asc" } });
  const temas = [...new Set(soa.map((e) => e.control.tema))];
  return (
    <>
      <h1>Declaración de Aplicabilidad</h1>
      <p className="muted">Indique si cada control aplica y por qué. Los controles que vienen de un riesgo muestran su origen. Toda exclusión necesita justificación.</p>
      <p><a href={`/api/p/${params.id}/export?tipo=soa`}>Descargar SoA (CSV)</a></p>
      {temas.map((tema) => (
        <details className="card" key={tema} open={tema === temas[0]}>
          <summary><b>Controles {tema.toLowerCase()}</b> ({soa.filter((e) => e.control.tema === tema).length})</summary>
          {soa.filter((e) => e.control.tema === tema).map((e) => (
            <form key={e.id} action={actualizarSoA.bind(null, params.id, e.controlCodigo)} style={{ borderTop: "1px solid var(--line)", paddingTop: ".5rem", marginTop: ".5rem" }}>
              <h3>{e.controlCodigo} {e.control.nombre}</h3>
              {e.origen && <span className="chip">{e.origen}</span>}
              <div className="row">
                <div><label htmlFor={`a-${e.id}`}>¿Aplica?</label>
                  <select id={`a-${e.id}`} name="aplicable" defaultValue={e.aplicable ? "si" : "no"}><option value="si">Sí</option><option value="no">No</option></select></div>
                <div><label htmlFor={`s-${e.id}`}>Estado</label>
                  <select id={`s-${e.id}`} name="estado" defaultValue={e.estado}>{ESTADOS.map((s) => <option key={s}>{s}</option>)}</select></div>
              </div>
              <label htmlFor={`j-${e.id}`}>Justificación</label>
              <input id={`j-${e.id}`} name="justificacion" defaultValue={e.justificacion} />
              <button type="submit">Guardar control</button>
            </form>
          ))}
        </details>
      ))}
    </>
  );
}
