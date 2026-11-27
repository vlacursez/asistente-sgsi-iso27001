import { prisma } from "@/lib/db";
import { crearEvidencia } from "@/app/actions";
import { Campo, Sel, Eliminar } from "@/components/ui";

const TIPOS = ["Política", "Procedimiento", "Registro", "Acta", "Informe", "Captura de pantalla", "Otro"];

export default async function Evidencias({ params }: { params: { id: string } }) {
  const id = params.id;
  const [evidencias, preguntas, controles] = await Promise.all([
    prisma.evidencia.findMany({ where: { proyectoId: id }, orderBy: { nombre: "asc" } }),
    prisma.pregunta.findMany({ orderBy: { id: "asc" } }),
    prisma.controlAnexoA.findMany({ orderBy: { codigo: "asc" }, select: { codigo: true, nombre: true } }),
  ]);
  const esperadas = new Map<string, Set<string>>();
  for (const q of preguntas) {
    if (!esperadas.has(q.requisito)) esperadas.set(q.requisito, new Set());
    if (q.evidencia) esperadas.get(q.requisito)!.add(q.evidencia);
  }
  const registrados = new Set(evidencias.map((e) => e.requisito.trim()));
  const filas = [...esperadas.entries()].sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true }));
  const cubiertos = filas.filter(([r]) => registrados.has(r)).length;

  return (
    <>
      <h1>Evidencias</h1>
      <p className="muted lead">Registre los documentos y registros que demuestran que cumple cada requisito. Indique el requisito (por ejemplo 7.2) para que cuente en la cobertura.</p>

      <div className="card">
        <h2>Cobertura por requisito: {cubiertos} de {filas.length}</h2>
        <div className="tablewrap"><table>
          <thead><tr><th>Requisito</th><th>Evidencia esperada</th><th>Estado</th></tr></thead>
          <tbody>{filas.map(([req, ev]) => (
            <tr key={req}><td>{req}</td><td>{[...ev].join("; ")}</td>
              <td>{registrados.has(req) ? <span className="badge b-ok">Registrada</span> : <span className="badge b-warn">Pendiente</span>}</td></tr>))}</tbody>
        </table></div>
      </div>

      <form className="card" action={crearEvidencia.bind(null, id)}>
        <h2>Registrar evidencia</h2>
        <div className="row">
          <Campo id="v-nom" label="Nombre del documento o registro"><input id="v-nom" name="nombre" required /></Campo>
          <Campo id="v-tipo" label="Tipo"><Sel id="v-tipo" name="tipo" opts={TIPOS} /></Campo>
          <Campo id="v-ver" label="Versión"><input id="v-ver" name="version" defaultValue="1.0" /></Campo>
        </div>
        <div className="row">
          <Campo id="v-req" label="Requisito (ej.: 4.3, 7.2, 9.2)"><input id="v-req" name="requisito" /></Campo>
          <Campo id="v-ctl" label="Control del Anexo A (opcional)">
            <select id="v-ctl" name="controlCodigo" defaultValue="">
              <option value="">Sin control asociado</option>
              {controles.map((c) => <option key={c.codigo} value={c.codigo}>{c.codigo} {c.nombre}</option>)}
            </select>
          </Campo>
          <Campo id="v-url" label="Enlace o ubicación"><input id="v-url" name="url" placeholder="Carpeta, SharePoint o URL" /></Campo>
        </div>
        <button type="submit">Registrar evidencia</button>
      </form>

      {evidencias.length === 0 ? <div className="empty">Aún no hay evidencias registradas.</div> : (
        <div className="card tablewrap"><table>
          <thead><tr><th>Nombre</th><th>Tipo</th><th>Versión</th><th>Requisito</th><th>Control</th><th>Ubicación</th><th></th></tr></thead>
          <tbody>{evidencias.map((e) => (
            <tr key={e.id}><td>{e.nombre}</td><td>{e.tipo}</td><td>{e.version}</td><td>{e.requisito}</td><td>{e.controlCodigo}</td><td>{e.url}</td>
              <td><Eliminar proyectoId={id} modelo="evidencia" id={e.id} /></td></tr>))}</tbody>
        </table></div>
      )}
    </>
  );
}
