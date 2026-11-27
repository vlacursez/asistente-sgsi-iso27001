import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { guardarRespuesta } from "@/app/actions";
import { ESTADOS } from "@/lib/motor";

export default async function Clausula({ params }: { params: { id: string; n: string } }) {
  const c = await prisma.clausula.findUnique({ where: { numero: Number(params.n) }, include: { preguntas: { orderBy: { id: "asc" } } } });
  if (!c) notFound();
  const respuestas = await prisma.respuesta.findMany({ where: { proyectoId: params.id, preguntaId: { in: c.preguntas.map((q) => q.id) } } });
  const por = new Map(respuestas.map((r) => [r.preguntaId, r]));

  return (
    <>
      <h1>Cláusula {c.numero}: {c.titulo}</h1>
      <p className="muted">Responda con sus propias palabras. Puede guardar un avance y volver después.</p>
      {c.preguntas.map((q) => {
        const r = por.get(q.id);
        return (
          <form key={q.id} className="card" action={guardarRespuesta.bind(null, params.id, q.id)}>
            <h3>{q.enunciado}</h3>
            <details>
              <summary>Ayuda y ejemplo</summary>
              <p className="muted">{q.ayuda}</p>
              <p className="muted">Ejemplo: {q.ejemplo}</p>
            </details>
            <label htmlFor={`v-${q.id}`}>Su respuesta</label>
            <textarea id={`v-${q.id}`} name="valor" defaultValue={r?.valor ?? ""} />
            <div className="row">
              <div>
                <label htmlFor={`e-${q.id}`}>Estado</label>
                <select id={`e-${q.id}`} name="estado" defaultValue={r?.estado ?? "En recolección"}>
                  {ESTADOS.map((e) => <option key={e}>{e}</option>)}
                </select>
              </div>
            </div>
            <p className="muted">Evidencia esperada: {q.evidencia}</p>
            <p className="why">Requisito {q.requisito}. Controles relacionados: {q.controlesSugeridos.split(",").map((x) => <span className="chip" key={x}>{x}</span>)}</p>
            <button type="submit">Guardar respuesta</button>
          </form>
        );
      })}
    </>
  );
}
