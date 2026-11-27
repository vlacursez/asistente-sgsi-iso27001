import { PrismaClient } from "@prisma/client";
import { clausulas, preguntas, controles, amenazas } from "./catalogo";

const prisma = new PrismaClient();

async function main() {
  for (const c of clausulas) {
    await prisma.clausula.upsert({ where: { numero: c.numero }, update: c, create: c });
  }
  for (const [id, clausulaNumero, requisito, enunciado, ayuda, ejemplo, evidencia, ctl] of preguntas) {
    const controlesSugeridos = ctl.split(",").map((x) => "A." + x.trim()).join(",");
    const data = { clausulaNumero, requisito, enunciado, ayuda, ejemplo, evidencia, controlesSugeridos };
    await prisma.pregunta.upsert({ where: { id }, update: data, create: { id, ...data } });
  }
  for (const c of controles) {
    await prisma.controlAnexoA.upsert({ where: { codigo: c.codigo }, update: c, create: c });
  }
  await prisma.reglaAsociacion.deleteMany();
  for (const a of amenazas) {
    await prisma.amenaza.upsert({
      where: { id: a.id }, update: { nombre: a.nombre }, create: { id: a.id, nombre: a.nombre },
    });
    for (const [controlCodigo, porque] of a.reglas) {
      await prisma.reglaAsociacion.create({ data: { amenazaId: a.id, controlCodigo, porque } });
    }
  }
  console.log(`Catálogo cargado: ${controles.length} controles, ${preguntas.length} preguntas, ${amenazas.length} amenazas.`);
}

main().finally(() => prisma.$disconnect());
