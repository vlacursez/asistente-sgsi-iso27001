import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { estadoClausula } from "@/lib/motor";

export const dynamic = "force-dynamic";

// Las cláusulas 7 a 10 tienen pantalla dedicada; el resto usa el cuestionario guiado.
const DEDICADAS: Record<number, string> = { 7: "soporte", 8: "operacion", 9: "desempeno", 10: "mejora" };

export default async function ProyectoLayout({ children, params }: { children: React.ReactNode; params: { id: string } }) {
  const proyecto = await prisma.proyecto.findUnique({ where: { id: params.id }, include: { empresa: true, respuestas: true } });
  if (!proyecto) notFound();
  const clausulas = await prisma.clausula.findMany({ include: { preguntas: { select: { id: true } } }, orderBy: { numero: "asc" } });
  const base = `/p/${proyecto.id}`;
  return (
    <div className="shell">
      <aside className="side">
        <h2>{proyecto.empresa.nombre}</h2>
        <div className="sub">{proyecto.nombre}</div>
        <nav aria-label="Pasos del SGSI">
          <Link href={base}>Resumen y brechas</Link>
          <Link href={`${base}/tablero`}>Tablero de indicadores</Link>
          <hr />
          {clausulas.map((c) => {
            const ids = new Set(c.preguntas.map((q) => q.id));
            const { pct } = estadoClausula(c.preguntas.length, proyecto.respuestas.filter((r) => ids.has(r.preguntaId)));
            const destino = DEDICADAS[c.numero] ? `${base}/${DEDICADAS[c.numero]}` : `${base}/clausula/${c.numero}`;
            return (
              <Link key={c.numero} href={destino}>
                Cláusula {c.numero}: {c.titulo}
                <div className="rail"><i style={{ width: `${pct}%` }} /></div>
              </Link>
            );
          })}
          <hr />
          <Link href={`${base}/activos`}>Activos de información</Link>
          <Link href={`${base}/riesgos`}>Riesgos y controles</Link>
          <Link href={`${base}/soa`}>Declaración de Aplicabilidad</Link>
          <hr />
          <Link href={`${base}/plan`}>Plan de acción</Link>
          <Link href={`${base}/evidencias`}>Evidencias</Link>
          <hr />
          <Link href="/">Cambiar de proyecto</Link>
        </nav>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
