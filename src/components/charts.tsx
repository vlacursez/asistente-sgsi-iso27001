import { Fragment } from "react";
import Link from "next/link";
import { nivelRiesgo } from "@/lib/motor";

export type Parte = { l: string; v: number; c: string };
export const suma = (partes: Parte[]) => partes.reduce((n, p) => n + p.v, 0);

export function Tarjeta({ titulo, nota, children }: { titulo: React.ReactNode; nota?: React.ReactNode; children: React.ReactNode }) {
  return (<div className="card"><h3>{titulo}</h3>{children}{nota && <p className="why">{nota}</p>}</div>);
}

export function Vacio({ texto, href }: { texto: string; href?: string }) {
  return (<p className="muted">{texto}{href && <> <Link href={href}>Registrar datos</Link></>}</p>);
}

// Barra apilada con cifras y leyenda en texto (el color nunca es el único dato).
export function Apilada({ partes, etiqueta }: { partes: Parte[]; etiqueta: string }) {
  const tot = suma(partes);
  if (!tot) return null;
  return (
    <>
      <div className="stack" role="img" aria-label={`${etiqueta}: ${partes.map((p) => `${p.l} ${p.v}`).join(", ")}`}>
        {partes.filter((p) => p.v).map((p) => (
          <span key={p.l} style={{ width: `${(p.v / tot) * 100}%`, background: `var(${p.c})` }}>{p.v}</span>
        ))}
      </div>
      <div className="leg">
        {partes.map((p) => (
          <span key={p.l}><i style={{ background: `var(${p.c})` }} />{p.l}: {p.v} ({Math.round((p.v / tot) * 100)}%)</span>
        ))}
      </div>
    </>
  );
}

export function Barras({ filas }: { filas: { l: string; p: number }[] }) {
  return (
    <>
      {filas.map((f) => (
        <div className="hb" key={f.l}>
          <span>{f.l}</span>
          <div className="bar" role="img" aria-label={`${f.l}: ${f.p}%`}><i style={{ width: `${f.p}%` }} /></div>
          <b>{f.p}%</b>
        </div>
      ))}
    </>
  );
}

export function MapaCalor({ riesgos }: { riesgos: { impacto: number; probabilidad: number }[] }) {
  const m = Array.from({ length: 5 }, () => Array<number>(5).fill(0));
  const lim = (n: number) => Math.min(5, Math.max(1, n)) - 1;
  riesgos.forEach((r) => { m[lim(r.impacto)][lim(r.probabilidad)]++; });
  const esc = [1, 2, 3, 4, 5];
  return (
    <>
      <div className="hm" role="img" aria-label="Mapa de calor de riesgos por impacto y probabilidad">
        <div />
        {esc.map((p) => <div className="hl" key={p}>P{p}</div>)}
        {[5, 4, 3, 2, 1].map((i) => (
          <Fragment key={i}>
            <div className="hl">I{i}</div>
            {esc.map((p) => {
              const n = m[i - 1][p - 1];
              const t = nivelRiesgo(i, p).etiqueta;
              return (<div key={p} className={`hc z-${t}`} title={`Impacto ${i} × probabilidad ${p}: nivel ${t}`}><b>{n || ""}</b><small>{t}</small></div>);
            })}
          </Fragment>
        ))}
      </div>
      <p className="why">I = impacto, P = probabilidad. Cada celda muestra cuántos riesgos caen allí.</p>
    </>
  );
}

export function Linea({ nombre, meta, mediciones }: { nombre: string; meta: number; mediciones: { periodo: string; valor: number }[] }) {
  const ms = [...mediciones].sort((a, b) => a.periodo.localeCompare(b.periodo)).slice(-12);
  if (!ms.length) return <Vacio texto="Sin mediciones todavía." />;
  const vs = [...ms.map((m) => m.valor), meta];
  const lo = Math.min(...vs), hi = Math.max(...vs), pad = (hi - lo || 1) * 0.18, a = lo - pad, b = hi + pad;
  const W = 320, H = 130, L = 14, R = 14, T = 12, B = 24;
  const x = (k: number) => (ms.length === 1 ? W / 2 : L + (k * (W - L - R)) / (ms.length - 1));
  const y = (v: number) => T + ((b - v) / (b - a)) * (H - T - B);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Evolución de ${nombre} frente a la meta ${meta}`} style={{ width: "100%", height: "auto" }}>
      <line x1={L} x2={W - R} y1={y(meta)} y2={y(meta)} stroke="var(--amber)" strokeDasharray="4 3" />
      <text x={W - R} y={y(meta) - 3} textAnchor="end" fontSize="9" fill="var(--amber)">meta {meta}</text>
      <polyline points={ms.map((m, k) => `${x(k).toFixed(1)},${y(m.valor).toFixed(1)}`).join(" ")} fill="none" stroke="var(--teal)" strokeWidth="2" />
      {ms.map((m, k) => (
        <Fragment key={m.periodo}>
          <circle cx={x(k)} cy={y(m.valor)} r="3" fill="var(--teal)" />
          <text x={x(k)} y={y(m.valor) - 6} textAnchor="middle" fontSize="9" fill="var(--ink)">{m.valor}</text>
          <text x={x(k)} y={H - 8} textAnchor="middle" fontSize="9" fill="var(--slate)">{m.periodo.slice(2)}</text>
        </Fragment>
      ))}
    </svg>
  );
}
