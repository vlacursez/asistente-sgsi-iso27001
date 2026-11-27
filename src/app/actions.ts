"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { nivelRiesgo, sugerirControles } from "@/lib/motor";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const n = (fd: FormData, k: string, d = 3) => Math.min(5, Math.max(1, Number(fd.get(k)) || d));

export async function crearProyecto(fd: FormData) {
  const empresa = await prisma.empresa.create({
    data: { nombre: s(fd, "empresa"), sector: s(fd, "sector"), tamano: s(fd, "tamano"), pais: s(fd, "pais") || "Colombia" },
  });
  const proyecto = await prisma.proyecto.create({ data: { empresaId: empresa.id, nombre: s(fd, "proyecto") } });
  const controles = await prisma.controlAnexoA.findMany({ select: { codigo: true } });
  await prisma.entradaSoA.createMany({ data: controles.map((c) => ({ proyectoId: proyecto.id, controlCodigo: c.codigo })) });
  redirect(`/p/${proyecto.id}`);
}

export async function guardarRespuesta(proyectoId: string, preguntaId: string, fd: FormData) {
  const data = { valor: s(fd, "valor"), estado: s(fd, "estado") || "En recolección" };
  await prisma.respuesta.upsert({
    where: { proyectoId_preguntaId: { proyectoId, preguntaId } },
    update: data, create: { proyectoId, preguntaId, ...data },
  });
  revalidatePath(`/p/${proyectoId}`, "layout");
}

export async function crearActivo(proyectoId: string, fd: FormData) {
  await prisma.activo.create({
    data: {
      proyectoId, nombre: s(fd, "nombre"), tipo: s(fd, "tipo"), clasificacion: s(fd, "clasificacion"),
      criticidad: n(fd, "criticidad"), propietario: s(fd, "propietario"),
    },
  });
  revalidatePath(`/p/${proyectoId}`, "layout");
}

export async function crearRiesgo(proyectoId: string, fd: FormData) {
  const activo = await prisma.activo.findUnique({ where: { id: s(fd, "activoId") } });
  if (!activo) return;
  const amenazaId = s(fd, "amenazaId");
  const impacto = n(fd, "impacto");
  const probabilidad = n(fd, "probabilidad");
  const sugeridos = await sugerirControles(amenazaId, activo.clasificacion);
  const riesgo = await prisma.riesgo.create({
    data: {
      proyectoId, activoId: activo.id, amenazaId, vulnerabilidad: s(fd, "vulnerabilidad"),
      impacto, probabilidad, nivel: nivelRiesgo(impacto, probabilidad).valor, decision: s(fd, "decision") || "Mitigar",
      controles: { create: sugeridos.map((c) => ({ controlCodigo: c.codigo, porque: c.porque })) },
    },
    include: { amenaza: true },
  });
  // El riesgo alimenta la SoA: los controles sugeridos quedan marcados con su origen.
  await prisma.entradaSoA.updateMany({
    where: { proyectoId, origen: "", controlCodigo: { in: sugeridos.map((c) => c.codigo) } },
    data: { origen: `Riesgo: ${riesgo.amenaza.nombre}` },
  });
  revalidatePath(`/p/${proyectoId}`, "layout");
}

export async function actualizarSoA(proyectoId: string, controlCodigo: string, fd: FormData) {
  await prisma.entradaSoA.update({
    where: { proyectoId_controlCodigo: { proyectoId, controlCodigo } },
    data: { aplicable: fd.get("aplicable") === "si", justificacion: s(fd, "justificacion"), estado: s(fd, "estado") },
  });
  revalidatePath(`/p/${proyectoId}`, "layout");
}

// ================= Iteración 2: cláusulas 7 a 9, plan de acción y evidencias =================
const rv = (id: string) => revalidatePath(`/p/${id}`, "layout");
const num = (fd: FormData, k: string) => Number(fd.get(k)) || 0;

const BORRABLES = ["competencia", "capacitacion", "comunicacion", "controlOperacional", "indicador", "auditoria", "evidencia", "planAccion", "revisionDireccion", "noConformidad", "mejora"];
export async function eliminar(proyectoId: string, modelo: string, id: string) {
  if (!BORRABLES.includes(modelo)) return;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (prisma as any)[modelo].deleteMany({ where: { id, proyectoId } });
  rv(proyectoId);
}

export async function crearCompetencia(proyectoId: string, fd: FormData) {
  await prisma.competencia.create({ data: { proyectoId, rol: s(fd, "rol"), competencia: s(fd, "competencia"), persona: s(fd, "persona"), evidencia: s(fd, "evidencia"), estado: s(fd, "estado") } });
  rv(proyectoId);
}
export async function crearCapacitacion(proyectoId: string, fd: FormData) {
  await prisma.capacitacion.create({ data: { proyectoId, tema: s(fd, "tema"), tipo: s(fd, "tipo"), fecha: s(fd, "fecha"), participantes: num(fd, "participantes") } });
  rv(proyectoId);
}
export async function crearComunicacion(proyectoId: string, fd: FormData) {
  await prisma.comunicacion.create({ data: { proyectoId, asunto: s(fd, "asunto"), tipo: s(fd, "tipo"), audiencia: s(fd, "audiencia"), medio: s(fd, "medio"), responsable: s(fd, "responsable"), frecuencia: s(fd, "frecuencia") } });
  rv(proyectoId);
}

export async function crearControlOperacional(proyectoId: string, fd: FormData) {
  await prisma.controlOperacional.create({ data: { proyectoId, proceso: s(fd, "proceso"), actividad: s(fd, "actividad"), responsable: s(fd, "responsable"), frecuencia: s(fd, "frecuencia"), estado: s(fd, "estado") } });
  rv(proyectoId);
}

export async function crearIndicador(proyectoId: string, fd: FormData) {
  await prisma.indicador.create({ data: { proyectoId, nombre: s(fd, "nombre"), formula: s(fd, "formula"), meta: num(fd, "meta"), unidad: s(fd, "unidad"), mejorEs: s(fd, "mejorEs"), frecuencia: s(fd, "frecuencia"), responsable: s(fd, "responsable") } });
  rv(proyectoId);
}
export async function crearMedicion(proyectoId: string, indicadorId: string, fd: FormData) {
  const ind = await prisma.indicador.findFirst({ where: { id: indicadorId, proyectoId } });
  if (!ind || !s(fd, "periodo") || s(fd, "valor") === "") return;
  await prisma.medicion.create({ data: { indicadorId, periodo: s(fd, "periodo"), valor: num(fd, "valor") } });
  rv(proyectoId);
}

export async function crearAuditoria(proyectoId: string, fd: FormData) {
  await prisma.auditoria.create({ data: { proyectoId, nombre: s(fd, "nombre"), alcance: s(fd, "alcance"), fecha: s(fd, "fecha"), auditor: s(fd, "auditor"), estado: s(fd, "estado") } });
  rv(proyectoId);
}
export async function crearHallazgo(proyectoId: string, auditoriaId: string, fd: FormData) {
  const aud = await prisma.auditoria.findFirst({ where: { id: auditoriaId, proyectoId } });
  if (!aud) return;
  const tipo = s(fd, "tipo");
  const h = await prisma.hallazgo.create({ data: { auditoriaId, tipo, requisito: s(fd, "requisito"), descripcion: s(fd, "descripcion") } });
  // Toda no conformidad se registra en la cláusula 10 para analizar su causa y verificar la acción.
  if (tipo.startsWith("No conformidad")) {
    await prisma.noConformidad.create({
      data: { proyectoId, hallazgoId: h.id, origen: `Auditoría: ${aud.nombre}`, requisito: h.requisito, descripcion: h.descripcion, fechaDeteccion: aud.fecha },
    });
  }
  rv(proyectoId);
}
export async function actualizarHallazgo(proyectoId: string, id: string, fd: FormData) {
  const h = await prisma.hallazgo.findFirst({ where: { id, auditoria: { proyectoId } } });
  if (!h) return;
  await prisma.hallazgo.update({ where: { id }, data: { estado: s(fd, "estado") } });
  rv(proyectoId);
}

export async function crearRevision(proyectoId: string, fd: FormData) {
  await prisma.revisionDireccion.create({ data: { proyectoId, fecha: s(fd, "fecha"), participantes: s(fd, "participantes"), entradas: s(fd, "entradas"), decisiones: s(fd, "decisiones") } });
  rv(proyectoId);
}

export async function crearAccion(proyectoId: string, fd: FormData) {
  await prisma.planAccion.create({ data: { proyectoId, accion: s(fd, "accion"), responsable: s(fd, "responsable"), fechaLimite: s(fd, "fechaLimite"), origen: s(fd, "origen") || "Manual" } });
  rv(proyectoId);
}
export async function crearAccionDesdeRiesgo(proyectoId: string, riesgoId: string) {
  const r = await prisma.riesgo.findFirst({ where: { id: riesgoId, proyectoId }, include: { activo: true, amenaza: true } });
  if (!r) return;
  await prisma.planAccion.create({
    data: { proyectoId, riesgoId, origen: "Riesgo", accion: `Implementar controles para: ${r.amenaza.nombre} en «${r.activo.nombre}»` },
  });
  rv(proyectoId);
}
export async function actualizarAccion(proyectoId: string, id: string, fd: FormData) {
  await prisma.planAccion.updateMany({
    where: { id, proyectoId },
    data: { accion: s(fd, "accion"), responsable: s(fd, "responsable"), fechaLimite: s(fd, "fechaLimite"), estado: s(fd, "estado") },
  });
  rv(proyectoId);
}

export async function crearEvidencia(proyectoId: string, fd: FormData) {
  await prisma.evidencia.create({
    data: { proyectoId, nombre: s(fd, "nombre"), tipo: s(fd, "tipo"), version: s(fd, "version") || "1.0", url: s(fd, "url"), requisito: s(fd, "requisito"), controlCodigo: s(fd, "controlCodigo") },
  });
  rv(proyectoId);
}

// ================= Iteración 3: cláusula 10 =================
export async function crearNC(proyectoId: string, fd: FormData) {
  await prisma.noConformidad.create({
    data: { proyectoId, origen: s(fd, "origen"), requisito: s(fd, "requisito"), descripcion: s(fd, "descripcion"), fechaDeteccion: s(fd, "fechaDeteccion"), correccion: s(fd, "correccion") },
  });
  rv(proyectoId);
}

export async function actualizarNC(proyectoId: string, id: string, fd: FormData) {
  const nc = await prisma.noConformidad.findFirst({ where: { id, proyectoId } });
  if (!nc) return;
  const causaRaiz = s(fd, "causaRaiz"), accion = s(fd, "accionCorrectiva"), verificacion = s(fd, "verificacion"), eficaz = s(fd, "eficaz");
  let estado = s(fd, "estado");
  // Una acción ineficaz reabre la no conformidad; no se cierra sin causa raíz, acción y verificación eficaz.
  if (eficaz === "No") estado = "Abierta";
  else if (estado === "Cerrada" && !(causaRaiz && accion && verificacion && eficaz === "Sí")) estado = "En verificación";
  const responsable = s(fd, "responsable"), fechaLimite = s(fd, "fechaLimite");
  await prisma.noConformidad.update({
    where: { id },
    data: { correccion: s(fd, "correccion"), causaRaiz, accionCorrectiva: accion, responsable, fechaLimite, verificacion, eficaz, estado },
  });
  // La acción correctiva también aparece en el plan de acción general.
  if (accion) {
    const est = estado === "Cerrada" ? "Completada" : estado === "Abierta" ? "Pendiente" : "En curso";
    const data = { accion, responsable, fechaLimite, estado: est, origen: "No conformidad" };
    const ex = await prisma.planAccion.findFirst({ where: { ncId: id, proyectoId } });
    if (ex) await prisma.planAccion.update({ where: { id: ex.id }, data });
    else await prisma.planAccion.create({ data: { proyectoId, ncId: id, ...data } });
  }
  rv(proyectoId);
}

export async function crearMejora(proyectoId: string, fd: FormData) {
  await prisma.mejora.create({
    data: { proyectoId, descripcion: s(fd, "descripcion"), origen: s(fd, "origen"), beneficio: s(fd, "beneficio"), responsable: s(fd, "responsable") },
  });
  rv(proyectoId);
}
export async function actualizarMejora(proyectoId: string, id: string, fd: FormData) {
  await prisma.mejora.updateMany({ where: { id, proyectoId }, data: { estado: s(fd, "estado") } });
  rv(proyectoId);
}
