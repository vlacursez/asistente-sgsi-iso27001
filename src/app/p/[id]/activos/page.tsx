import { prisma } from "@/lib/db";
import { crearActivo } from "@/app/actions";

const TIPOS = ["Datos", "Software", "Hardware", "Personas", "Instalaciones", "Servicios"];
const CLASES = ["Público", "Interno", "Confidencial", "Restringido"];

export default async function Activos({ params }: { params: { id: string } }) {
  const activos = await prisma.activo.findMany({ where: { proyectoId: params.id }, orderBy: { nombre: "asc" } });
  return (
    <>
      <h1>Activos de información</h1>
      <p className="muted">Registre lo que su empresa necesita proteger: datos, sistemas, equipos, personas, instalaciones y servicios.</p>
      <form className="card" action={crearActivo.bind(null, params.id)}>
        <h2>Agregar activo</h2>
        <div className="row">
          <div><label htmlFor="nombre">Nombre</label><input id="nombre" name="nombre" required placeholder="Ej.: Base de datos de clientes" /></div>
          <div><label htmlFor="tipo">Tipo</label><select id="tipo" name="tipo">{TIPOS.map((t) => <option key={t}>{t}</option>)}</select></div>
          <div><label htmlFor="clasificacion">Clasificación</label><select id="clasificacion" name="clasificacion" defaultValue="Interno">{CLASES.map((t) => <option key={t}>{t}</option>)}</select></div>
          <div><label htmlFor="criticidad">Criticidad (1 a 5)</label><input id="criticidad" name="criticidad" type="number" min={1} max={5} defaultValue={3} /></div>
          <div><label htmlFor="propietario">Propietario</label><input id="propietario" name="propietario" placeholder="Persona o área responsable" /></div>
        </div>
        <button type="submit">Agregar activo</button>
      </form>
      {activos.length === 0 ? (
        <div className="empty">Aún no hay activos. Agregue el primero para poder evaluar sus riesgos.</div>
      ) : (
        <div className="card tablewrap"><table>
          <thead><tr><th>Activo</th><th>Tipo</th><th>Clasificación</th><th>Criticidad</th><th>Propietario</th></tr></thead>
          <tbody>{activos.map((a) => (
            <tr key={a.id}><td>{a.nombre}</td><td>{a.tipo}</td><td>{a.clasificacion}</td><td>{a.criticidad}</td><td>{a.propietario}</td></tr>
          ))}</tbody>
        </table></div>
      )}
    </>
  );
}
