import { prisma } from "./db";

export const ESTADOS = ["Sin iniciar", "En recolección", "En revisión", "Completado"] as const;

export function nivelRiesgo(impacto: number, probabilidad: number) {
  const valor = impacto * probabilidad;
  const etiqueta = valor <= 4 ? "Bajo" : valor <= 9 ? "Medio" : valor <= 16 ? "Alto" : "Crítico";
  return { valor, etiqueta };
}

export type Sugerencia = { codigo: string; nombre: string; porque: string; requisito: string };

// Motor de asociación: amenaza (+ clasificación del activo) -> controles del Anexo A con su justificación.
export async function sugerirControles(amenazaId: string, clasificacion: string): Promise<Sugerencia[]> {
  const reglas = await prisma.reglaAsociacion.findMany({ where: { amenazaId }, include: { control: true } });
  const out: Sugerencia[] = reglas.map((r) => ({
    codigo: r.controlCodigo, nombre: r.control.nombre, porque: r.porque, requisito: r.requisito,
  }));
  if (["Confidencial", "Restringido"].includes(clasificacion)) {
    const extra = await prisma.controlAnexoA.findMany({ where: { codigo: { in: ["A.5.12", "A.8.24"] } } });
    for (const c of extra) {
      if (!out.some((o) => o.codigo === c.codigo)) {
        out.push({
          codigo: c.codigo, nombre: c.nombre, requisito: "6.1.3",
          porque: `El activo está clasificado como ${clasificacion}; requiere protección reforzada.`,
        });
      }
    }
  }
  return out;
}

export function estadoClausula(total: number, respuestas: { estado: string }[]) {
  const completadas = respuestas.filter((r) => r.estado === "Completado").length;
  const pct = total ? Math.round((completadas / total) * 100) : 0;
  let estado: (typeof ESTADOS)[number] = "Sin iniciar";
  if (total && completadas === total) estado = "Completado";
  else if (respuestas.some((r) => r.estado === "En revisión")) estado = "En revisión";
  else if (respuestas.some((r) => r.estado !== "Sin iniciar")) estado = "En recolección";
  return { completadas, pct, estado };
}

export const hoyISO = () => new Date().toISOString().slice(0, 10);

export function cumpleMeta(valor: number, meta: number, mejorEs: string) {
  return mejorEs === "Menor" ? valor <= meta : valor >= meta;
}

export function ultimaMedicion<T extends { periodo: string }>(ms: T[]): T | undefined {
  return [...ms].sort((a, b) => b.periodo.localeCompare(a.periodo))[0];
}
