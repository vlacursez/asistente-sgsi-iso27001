import { prisma } from "@/lib/db";

const csv = (rows: (string | number | boolean)[][]) =>
  "\uFEFF" + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
const descarga = (body: string, nombre: string) =>
  new Response(body, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename=${nombre}` } });

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const tipo = new URL(req.url).searchParams.get("tipo") ?? "json";
  const id = params.id;

  if (tipo === "soa") {
    const soa = await prisma.entradaSoA.findMany({ where: { proyectoId: id }, include: { control: true }, orderBy: { controlCodigo: "asc" } });
    return descarga(csv([
      ["Control", "Tema", "Nombre", "Aplicable", "Justificación", "Estado", "Origen"],
      ...soa.map((e) => [e.controlCodigo, e.control.tema, e.control.nombre, e.aplicable ? "Sí" : "No", e.justificacion, e.estado, e.origen]),
    ]), "SoA.csv");
  }
  if (tipo === "riesgos") {
    const r = await prisma.riesgo.findMany({ where: { proyectoId: id }, include: { activo: true, amenaza: true, controles: true } });
    return descarga(csv([
      ["Activo", "Amenaza", "Vulnerabilidad", "Impacto", "Probabilidad", "Nivel", "Decisión", "Controles"],
      ...r.map((x) => [x.activo.nombre, x.amenaza.nombre, x.vulnerabilidad, x.impacto, x.probabilidad, x.nivel, x.decision, x.controles.map((c) => c.controlCodigo).join(" ")]),
    ]), "riesgos.csv");
  }
  if (tipo === "plan") {
    const p = await prisma.planAccion.findMany({ where: { proyectoId: id }, orderBy: { fechaLimite: "asc" } });
    return descarga(csv([
      ["Acción", "Origen", "Responsable", "Fecha límite", "Estado"],
      ...p.map((a) => [a.accion, a.origen, a.responsable, a.fechaLimite, a.estado]),
    ]), "plan_de_accion.csv");
  }
  if (tipo === "evidencias") {
    const e = await prisma.evidencia.findMany({ where: { proyectoId: id }, orderBy: { nombre: "asc" } });
    return descarga(csv([
      ["Nombre", "Tipo", "Versión", "Requisito", "Control", "Ubicación"],
      ...e.map((x) => [x.nombre, x.tipo, x.version, x.requisito, x.controlCodigo, x.url]),
    ]), "evidencias.csv");
  }
  if (tipo === "nc") {
    const n = await prisma.noConformidad.findMany({ where: { proyectoId: id }, orderBy: { fechaDeteccion: "asc" } });
    return descarga(csv([
      ["Descripción", "Origen", "Requisito", "Detección", "Corrección", "Causa raíz", "Acción correctiva", "Responsable", "Fecha límite", "Verificación", "Eficaz", "Estado"],
      ...n.map((x) => [x.descripcion, x.origen, x.requisito, x.fechaDeteccion, x.correccion, x.causaRaiz, x.accionCorrectiva, x.responsable, x.fechaLimite, x.verificacion, x.eficaz, x.estado]),
    ]), "no_conformidades.csv");
  }
  const proyecto = await prisma.proyecto.findUnique({
    where: { id },
    include: {
      empresa: true, respuestas: true, activos: true, riesgos: { include: { controles: true } }, soa: true, evidencias: true,
      competencias: true, capacitaciones: true, comunicaciones: true, controlesOp: true,
      indicadores: { include: { mediciones: true } }, auditorias: { include: { hallazgos: true } },
      revisiones: true, planes: true, noConformidades: true, mejoras: true,
    },
  });
  return new Response(JSON.stringify(proyecto, null, 2), {
    headers: { "Content-Type": "application/json", "Content-Disposition": "attachment; filename=sgsi.json" },
  });
}
