import { prisma } from "@/lib/db";
import { cumpleMeta, estadoClausula, hoyISO, nivelRiesgo, ultimaMedicion } from "@/lib/motor";
import { Apilada, Barras, Linea, MapaCalor, Tarjeta, Vacio, suma } from "@/components/charts";

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
const cuenta = <T,>(arr: T[], f: (x: T) => string, v: string) => arr.filter((x) => f(x) === v).length;

export default async function Tablero({ params }: { params: { id: string } }) {
  const id = params.id;
  const base = `/p/${id}`;
  const [clausulas, respuestas, preguntas, soa, riesgos, planes, ncs, hallazgos, competencias, ops, indicadores, evidencias, capacitaciones] = await Promise.all([
    prisma.clausula.findMany({ include: { preguntas: { select: { id: true } } }, orderBy: { numero: "asc" } }),
    prisma.respuesta.findMany({ where: { proyectoId: id } }),
    prisma.pregunta.findMany({ select: { requisito: true } }),
    prisma.entradaSoA.findMany({ where: { proyectoId: id }, include: { control: { select: { tema: true } } } }),
    prisma.riesgo.findMany({ where: { proyectoId: id }, include: { activo: true, amenaza: true }, orderBy: { nivel: "desc" } }),
    prisma.planAccion.findMany({ where: { proyectoId: id } }),
    prisma.noConformidad.findMany({ where: { proyectoId: id } }),
    prisma.hallazgo.findMany({ where: { auditoria: { proyectoId: id } } }),
    prisma.competencia.findMany({ where: { proyectoId: id } }),
    prisma.controlOperacional.findMany({ where: { proyectoId: id } }),
    prisma.indicador.findMany({ where: { proyectoId: id }, include: { mediciones: true }, orderBy: { nombre: "asc" } }),
    prisma.evidencia.findMany({ where: { proyectoId: id }, select: { requisito: true } }),
    prisma.capacitacion.findMany({ where: { proyectoId: id } }),
  ]);

  const qOk = respuestas.filter((r) => r.estado === "Completado").length;
  const ap = soa.filter((e) => e.aplicable);
  const impl = cuenta(ap, (e) => e.estado, "Implementado");
  const par = cuenta(ap, (e) => e.estado, "Parcial");
  const nivelDe = (r: { impacto: number; probabilidad: number }) => nivelRiesgo(r.impacto, r.probabilidad).etiqueta;
  const lv = { Bajo: 0, Medio: 0, Alto: 0, Crítico: 0 } as Record<string, number>;
  riesgos.forEach((r) => { lv[nivelDe(r)]++; });
  const hoy = hoyISO();
  const abiertas = planes.filter((a) => a.estado !== "Completada");
  const vencidas = abiertas.filter((a) => a.fechaLimite && a.fechaLimite < hoy).length;
  const esp = [...new Set(preguntas.map((q) => q.requisito))];
  const reg = new Set(evidencias.map((e) => e.requisito.trim()));
  const evC = esp.filter((r) => reg.has(r)).length;
  const evP = esp.filter((r) => !reg.has(r)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const inds = indicadores.map((i) => {
    const u = ultimaMedicion(i.mediciones);
    return { i, ok: u ? cumpleMeta(u.valor, i.meta, i.mejorEs) : null };
  });
  const conMed = inds.filter((x) => x.ok !== null).length;
  const enMeta = inds.filter((x) => x.ok).length;
  const temas = [...new Set(soa.map((e) => e.control.tema))];
  const ncAbiertas = ncs.filter((n) => n.estado !== "Cerrada").length;
  const cerradasOk = ncs.filter((n) => n.estado === "Cerrada" && n.eficaz === "Sí").length;

  const filasClausula = clausulas.map((c) => {
    const ids = new Set(c.preguntas.map((q) => q.id));
    const { pct: p } = estadoClausula(c.preguntas.length, respuestas.filter((r) => ids.has(r.preguntaId)));
    return { l: `Cláusula ${c.numero}`, p };
  });
  const controlesParts: { l: string; v: number; c: string }[] = [
    { l: "Implementado", v: impl, c: "--green" }, { l: "Parcial", v: par, c: "--amber" }, { l: "No implementado", v: ap.length - impl - par, c: "--slate" },
  ];
  const nivelParts = [
    { l: "Bajo", v: lv.Bajo, c: "--green" }, { l: "Medio", v: lv.Medio, c: "--teal" }, { l: "Alto", v: lv.Alto, c: "--amber" }, { l: "Crítico", v: lv.Crítico, c: "--red" },
  ];
  const planParts = [
    { l: "Pendiente", v: cuenta(planes, (a) => a.estado, "Pendiente"), c: "--slate" },
    { l: "En curso", v: cuenta(planes, (a) => a.estado, "En curso"), c: "--teal" },
    { l: "Completada", v: cuenta(planes, (a) => a.estado, "Completada"), c: "--green" },
  ];
  const ncParts = [
    { l: "Abierta", v: cuenta(ncs, (n) => n.estado, "Abierta"), c: "--red" },
    { l: "Acción en curso", v: cuenta(ncs, (n) => n.estado, "Acción en curso"), c: "--amber" },
    { l: "En verificación", v: cuenta(ncs, (n) => n.estado, "En verificación"), c: "--teal" },
    { l: "Cerrada", v: cuenta(ncs, (n) => n.estado, "Cerrada"), c: "--green" },
  ];
  const hallParts = [
    { l: "No conformidad mayor", v: cuenta(hallazgos, (h) => h.tipo, "No conformidad mayor"), c: "--red" },
    { l: "No conformidad menor", v: cuenta(hallazgos, (h) => h.tipo, "No conformidad menor"), c: "--amber" },
    { l: "Observación", v: cuenta(hallazgos, (h) => h.tipo, "Observación"), c: "--teal" },
    { l: "Oportunidad de mejora", v: cuenta(hallazgos, (h) => h.tipo, "Oportunidad de mejora"), c: "--green" },
  ];
  const compParts = [
    { l: "Cubierta", v: cuenta(competencias, (x) => x.estado, "Cubierta"), c: "--green" },
    { l: "En formación", v: cuenta(competencias, (x) => x.estado, "En formación"), c: "--amber" },
    { l: "Brecha de competencia", v: cuenta(competencias, (x) => x.estado, "Brecha de competencia"), c: "--red" },
  ];
  const opsParts = [
    { l: "En operación", v: cuenta(ops, (x) => x.estado, "En operación"), c: "--green" },
    { l: "Planificado", v: cuenta(ops, (x) => x.estado, "Planificado"), c: "--slate" },
    { l: "Con desviación", v: cuenta(ops, (x) => x.estado, "Con desviación"), c: "--red" },
  ];
  const top = riesgos.slice(0, 5);

  return (
    <>
      <h1>Tablero de indicadores</h1>
      <p className="muted lead">Se genera con lo que se registra en la aplicación y se actualiza solo. Cada gráfico indica cómo se calcula.</p>

      <div className="grid">
        <div className="card kpi"><b>{pct(qOk, preguntas.length)}%</b><span>cuestionario completado ({qOk} de {preguntas.length})</span></div>
        <div className="card kpi"><b>{pct(impl, ap.length)}%</b><span>controles aplicables implementados</span></div>
        <div className="card kpi"><b>{lv.Alto + lv.Crítico}</b><span>riesgos altos o críticos de {riesgos.length}</span></div>
        <div className="card kpi"><b>{pct(evC, esp.length)}%</b><span>requisitos con evidencia</span></div>
        <div className="card kpi"><b>{vencidas}</b><span>acciones vencidas de {abiertas.length} abiertas</span></div>
        <div className="card kpi"><b>{ncAbiertas}</b><span>no conformidades abiertas</span></div>
        <div className="card kpi"><b>{conMed ? `${enMeta} de ${conMed}` : "—"}</b><span>indicadores del SGSI en meta</span></div>
      </div>

      <h2>Cumplimiento de la norma</h2>
      <div className="cg">
        <Tarjeta titulo="Avance por cláusula (4 a 10)" nota="Respuestas del cuestionario en estado Completado sobre el total de preguntas de cada cláusula.">
          <Barras filas={filasClausula} />
        </Tarjeta>
        <Tarjeta titulo="Controles del Anexo A aplicables, por estado" nota="Cuenta solo los controles marcados como aplicables en la Declaración de Aplicabilidad.">
          {suma(controlesParts) ? <Apilada partes={controlesParts} etiqueta="Controles aplicables por estado" /> : <Vacio texto="Sin controles aplicables." href={`${base}/soa`} />}
        </Tarjeta>
        <Tarjeta titulo="Implementación por tema del Anexo A" nota="Controles implementados sobre los aplicables de cada tema.">
          <Barras filas={temas.map((t) => {
            const a = ap.filter((e) => e.control.tema === t);
            return { l: t, p: pct(cuenta(a, (e) => e.estado, "Implementado"), a.length) };
          })} />
        </Tarjeta>
        <Tarjeta titulo="Cobertura de evidencias" nota={`Requisitos con al menos una evidencia registrada sobre ${esp.length} requisitos del cuestionario.`}>
          <Barras filas={[{ l: "Requisitos con evidencia", p: pct(evC, esp.length) }]} />
          {evP.length ? <p className="muted">Pendientes: {evP.slice(0, 10).map((r) => <span className="chip" key={r}>{r}</span>)}{evP.length > 10 && "…"}</p> : <p className="muted">Todos los requisitos tienen evidencia.</p>}
        </Tarjeta>
      </div>

      <h2>Riesgos</h2>
      <div className="cg">
        <Tarjeta titulo="Mapa de calor">
          {riesgos.length ? <MapaCalor riesgos={riesgos} /> : <Vacio texto="Aún no hay riesgos evaluados." href={`${base}/riesgos`} />}
        </Tarjeta>
        <Tarjeta titulo="Riesgos por nivel" nota="Nivel = impacto × probabilidad: hasta 4 bajo, hasta 9 medio, hasta 16 alto, más de 16 crítico.">
          {suma(nivelParts) ? <Apilada partes={nivelParts} etiqueta="Riesgos por nivel" /> : <Vacio texto="Aún no hay riesgos evaluados." href={`${base}/riesgos`} />}
        </Tarjeta>
        <Tarjeta titulo="Cinco riesgos de mayor nivel">
          {top.length ? (
            <div className="tablewrap"><table>
              <thead><tr><th>Riesgo</th><th>Nivel</th><th>Decisión</th></tr></thead>
              <tbody>{top.map((r) => (
                <tr key={r.id}><td>{r.amenaza.nombre} en «{r.activo.nombre}»</td><td><b className={`n-${nivelDe(r)}`}>{r.nivel} {nivelDe(r)}</b></td><td>{r.decision}</td></tr>
              ))}</tbody>
            </table></div>
          ) : <Vacio texto="Aún no hay riesgos evaluados." href={`${base}/riesgos`} />}
        </Tarjeta>
      </div>

      <h2>Operación, desempeño y mejora</h2>
      <div className="cg">
        <Tarjeta titulo="Plan de acción" nota={vencidas ? `${vencidas} acciones abiertas están vencidas.` : "Sin acciones vencidas."}>
          {suma(planParts) ? <Apilada partes={planParts} etiqueta="Acciones por estado" /> : <Vacio texto="Aún no hay acciones." href={`${base}/plan`} />}
        </Tarjeta>
        <Tarjeta titulo="No conformidades por estado" nota={`Cerradas con acción eficaz: ${cerradasOk}.`}>
          {suma(ncParts) ? <Apilada partes={ncParts} etiqueta="No conformidades por estado" /> : <Vacio texto="Aún no hay no conformidades." href={`${base}/mejora`} />}
        </Tarjeta>
        <Tarjeta titulo="Hallazgos de auditoría por tipo" nota={`Hallazgos abiertos: ${cuenta(hallazgos, (h) => h.estado, "Abierto")} de ${hallazgos.length}.`}>
          {suma(hallParts) ? <Apilada partes={hallParts} etiqueta="Hallazgos por tipo" /> : <Vacio texto="Aún no hay hallazgos." href={`${base}/desempeno`} />}
        </Tarjeta>
        <Tarjeta titulo="Competencias del personal" nota={`Capacitaciones registradas: ${capacitaciones.length}, con ${capacitaciones.reduce((n, c) => n + c.participantes, 0)} participaciones.`}>
          {suma(compParts) ? <Apilada partes={compParts} etiqueta="Competencias por estado" /> : <Vacio texto="Aún no hay competencias definidas." href={`${base}/soporte`} />}
        </Tarjeta>
        <Tarjeta titulo="Controles operacionales">
          {suma(opsParts) ? <Apilada partes={opsParts} etiqueta="Controles operacionales por estado" /> : <Vacio texto="Aún no hay controles operacionales." href={`${base}/operacion`} />}
        </Tarjeta>
      </div>

      <h2>Indicadores del SGSI (cláusula 9)</h2>
      {inds.length === 0 ? (
        <div className="empty">Aún no hay indicadores. Defínalos en la cláusula 9 y registre sus mediciones para ver su evolución aquí.</div>
      ) : (
        <div className="cg">
          {inds.map(({ i, ok }) => (
            <Tarjeta key={i.id}
              titulo={<>{i.nombre} {ok === null ? <span className="badge b-warn">Sin medición</span> : ok ? <span className="badge b-ok">Cumple la meta</span> : <span className="badge b-bad">No cumple la meta</span>}</>}
              nota={`Meta: ${i.mejorEs === "Menor" ? "máximo" : "mínimo"} ${i.meta} ${i.unidad} · últimas 12 mediciones.`}>
              <Linea nombre={i.nombre} meta={i.meta} mediciones={i.mediciones} />
            </Tarjeta>
          ))}
        </div>
      )}
    </>
  );
}
