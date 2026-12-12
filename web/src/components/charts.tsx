"use client";

import { useState } from "react";
import { useApp } from "./AppProvider";

// 차트는 외부 라이브러리 없이 직접 그린 SVG입니다. 계열이 하나뿐이라 색은 강조색 하나만 씁니다.
const ACCENT = "#0f766e";
const INK = "#14201f";
const MUTED = "#5d6b69";
const GRID = "#e3e8e7";

export function ChartCard({ title, note, children, table }: { title: string; note?: string; children: React.ReactNode; table: { head: [string, string]; rows: [string, number | string][] } }) {
  const { x } = useApp();
  return (
    <section className="ops-card">
      <h3 className="text-[15px] font-bold">{title}</h3>
      {note && <p className="text-[12.5px] text-muted">{note}</p>}
      {children}
      <details className="text-[12.5px] text-muted">
        <summary className="cursor-pointer">{x("표로 보기", "Lihat tabel")}</summary>
        <table className="mt-1.5 w-full text-left">
          <thead><tr><th className="font-semibold">{table.head[0]}</th><th className="text-right font-semibold">{table.head[1]}</th></tr></thead>
          <tbody>{table.rows.map(([k, v]) => <tr key={k}><td>{k}</td><td className="text-right tabular-nums">{v}</td></tr>)}</tbody>
        </table>
      </details>
    </section>
  );
}

// 가로 막대. share를 주면 첫 항목 대비 비율을 함께 적습니다(단계별 전환).
export function HBars({ data, share = false, unit = "" }: { data: { name: string; count: number }[]; share?: boolean; unit?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 360, ROW = 30, LABEL = 112, MAXW = 170;
  const max = Math.max(1, ...data.map((d) => d.count));
  const first = data[0]?.count || 1;
  return (
    <svg viewBox={`0 0 ${W} ${data.length * ROW}`} className="w-full" role="img" aria-label="bar chart">
      {data.map((d, i) => {
        const w = Math.max(2, (d.count / max) * MAXW);
        const y = i * ROW;
        return (
          <g key={d.name} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <rect x={0} y={y} width={W} height={ROW} fill={hover === i ? "#f3f5f4" : "transparent"} />
            <text x={LABEL - 8} y={y + ROW / 2} textAnchor="end" dominantBaseline="central" fontSize="12" fill={INK}>{d.name}</text>
            <path d={`M${LABEL},${y + 8} h${w - 4} a4,4 0 0 1 4,4 v6 a4,4 0 0 1 -4,4 h${-(w - 4)} z`} fill={ACCENT} opacity={hover === null || hover === i ? 1 : 0.55} />
            <text x={LABEL + w + 6} y={y + ROW / 2} dominantBaseline="central" fontSize="12" fill={INK} fontWeight="600">
              {d.count}{unit}
              {share && i > 0 && <tspan fill={MUTED} fontWeight="400"> · {Math.round((d.count / first) * 100)}%</tspan>}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// 주별 추이 선. 마우스를 올리면 그 주의 값을 보여 줍니다.
export function WeeklyLine({ data }: { data: { week: number; count: number }[] }) {
  const { x: tr } = useApp();
  const wk = (n: number) => tr(`${n}주차`, `Mg ${n}`);
  const cnt = (n: number) => tr(`${n}건`, String(n));
  const [hover, setHover] = useState<number | null>(null);
  const W = 360, H = 160, L = 28, R = 12, T = 14, B = 24;
  const max = Math.max(4, Math.ceil(Math.max(...data.map((d) => d.count)) / 4) * 4);
  const x = (i: number) => L + (i * (W - L - R)) / Math.max(1, data.length - 1);
  const y = (v: number) => T + (1 - v / max) * (H - T - B);
  const path = data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d.count).toFixed(1)}`).join("");
  const move = (e: React.MouseEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W;
    setHover(Math.max(0, Math.min(data.length - 1, Math.round(((px - L) / (W - L - R)) * (data.length - 1)))));
  };
  const h = hover === null ? null : data[hover];
  const last = data.length - 1;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={tr("주별 문의 수 추이", "Tren pertanyaan per minggu")} onMouseMove={move} onMouseLeave={() => setHover(null)}>
      {[0, max / 2, max].map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke={GRID} />
          <text x={L - 6} y={y(v)} textAnchor="end" dominantBaseline="central" fontSize="11" fill={MUTED}>{v}</text>
        </g>
      ))}
      {[0, Math.floor(last / 2), last].map((i) => <text key={i} x={x(i)} y={H - 6} textAnchor={i === 0 ? "start" : i === last ? "end" : "middle"} fontSize="11" fill={MUTED}>{wk(data[i].week)}</text>)}
      <path d={path} fill="none" stroke={ACCENT} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      {h === null && <><circle cx={x(last)} cy={y(data[last].count)} r="4" fill={ACCENT} stroke="#fff" strokeWidth="2" /><text x={x(last) - 8} y={y(data[last].count) - 9} textAnchor="end" fontSize="12" fontWeight="600" fill={INK}>{cnt(data[last].count)}</text></>}
      {h !== null && hover !== null && (
        <>
          <line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} stroke={MUTED} strokeDasharray="3 3" />
          <circle cx={x(hover)} cy={y(h.count)} r="4" fill={ACCENT} stroke="#fff" strokeWidth="2" />
          <text x={Math.min(W - R - 4, Math.max(L + 30, x(hover)))} y={T - 3} textAnchor="middle" fontSize="12" fontWeight="600" fill={INK}>{wk(h.week)} · {cnt(h.count)}</text>
        </>
      )}
    </svg>
  );
}
