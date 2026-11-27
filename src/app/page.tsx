import Link from "next/link";
import { prisma } from "@/lib/db";
import { crearProyecto } from "./actions";

export const dynamic = "force-dynamic";

export default async function Inicio() {
  const proyectos = await prisma.proyecto.findMany({ include: { empresa: true }, orderBy: { creadoEn: "desc" } });
  return (
    <main className="main" style={{ margin: "0 auto" }}>
      <h1>Asistente para implementar un SGSI</h1>
      <p className="muted">Levante la información de la empresa, evalúe riesgos y obtenga la Declaración de Aplicabilidad paso a paso.</p>

      <div className="card">
        <h2>Nuevo proyecto</h2>
        <form action={crearProyecto}>
          <div className="row">
            <div><label htmlFor="empresa">Empresa</label><input id="empresa" name="empresa" required /></div>
            <div><label htmlFor="proyecto">Nombre del proyecto</label><input id="proyecto" name="proyecto" defaultValue="Implementación ISO 27001" required /></div>
          </div>
          <div className="row">
            <div><label htmlFor="sector">Sector</label><input id="sector" name="sector" placeholder="Ej.: energía, salud, banca" /></div>
            <div><label htmlFor="tamano">Tamaño</label>
              <select id="tamano" name="tamano"><option>Micro (1-10)</option><option>Pequeña (11-50)</option><option>Mediana (51-200)</option><option>Grande (más de 200)</option></select></div>
            <div><label htmlFor="pais">País</label><input id="pais" name="pais" defaultValue="Colombia" /></div>
          </div>
          <button type="submit">Crear proyecto</button>
        </form>
      </div>

      <h2>Proyectos</h2>
      {proyectos.length === 0 ? (
        <div className="empty">Aún no hay proyectos. Cree el primero con el formulario de arriba.</div>
      ) : (
        proyectos.map((p) => (
          <div className="card" key={p.id}>
            <h3><Link href={`/p/${p.id}`}>{p.empresa.nombre}</Link></h3>
            <span className="muted">{p.nombre} · ISO/IEC {p.versionNorma}</span>
          </div>
        ))
      )}
    </main>
  );
}
