"use client";

import { useApp } from "./AppProvider";
import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology } from "topojson-specification";
import world from "world-atlas/countries-110m.json";

// 고객 출발 도시 지도. 지형은 world-atlas, 투영은 d3-geo로 계산하고 SVG로 직접 그립니다.
const W = 360, H = 300;
const SEOUL: [number, number] = [126.98, 37.57];
const topo = world as unknown as Topology;
const land = feature(topo, topo.objects.countries);
const projection = geoMercator()
  .fitExtent([[18, 18], [W - 18, H - 18]], { type: "MultiPoint", coordinates: [[95, -13], [140, 39]] })
  .clipExtent([[0, 0], [W, H]]);
const landPath = geoPath(projection)(land) ?? "";

// 도시가 가까이 몰려 있어 이름표 위치를 도시마다 정합니다.
const LABEL: Record<string, { dx: number; dy: number; anchor: "start" | "end" | "middle" }> = {
  Jakarta: { dx: -9, dy: -4, anchor: "end" },
  Bandung: { dx: -4, dy: 17, anchor: "end" },
  Surabaya: { dx: -4, dy: 21, anchor: "start" },
  Denpasar: { dx: 9, dy: -3, anchor: "start" },
  Medan: { dx: 0, dy: -11, anchor: "middle" },
};

export function OriginMap({ origins }: { origins: { city: string; lon: number; lat: number; count: number }[] }) {
  const { x: tr } = useApp();
  const [sx, sy] = projection(SEOUL)!;
  const max = Math.max(1, ...origins.map((o) => o.count));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-[#f3f5f4]" role="img" aria-label={tr("출발 도시별 고객 수 지도", "Peta jumlah pelanggan per kota asal")}>
      <path d={landPath} fill="#dfe5e3" stroke="#fff" strokeWidth="0.6" />
      {origins.map((o) => {
        const [x, y] = projection([o.lon, o.lat])!;
        const bend = (sx - x) * 0.18;
        return <path key={o.city} d={`M${x},${y} Q${(x + sx) / 2 + bend + 18},${(y + sy) / 2} ${sx},${sy}`} fill="none" stroke="#0f766e" strokeOpacity="0.45" strokeWidth={1 + (o.count / max) * 2.5} strokeLinecap="round" />;
      })}
      <circle cx={sx} cy={sy} r="5" fill="#14201f" stroke="#fff" strokeWidth="2" />
      <text x={sx + 9} y={sy + 4} fontSize="12" fontWeight="700" fill="#14201f">{tr("서울", "Seoul")}</text>
      {origins.map((o) => {
        const [x, y] = projection([o.lon, o.lat])!;
        const l = LABEL[o.city] ?? { dx: 9, dy: 4, anchor: "start" as const };
        return (
          <g key={o.city}>
            <circle cx={x} cy={y} r={4 + Math.sqrt(o.count / max) * 5} fill="#0f766e" stroke="#fff" strokeWidth="2"><title>{o.city} · {o.count}</title></circle>
            <text x={x + l.dx} y={y + l.dy} textAnchor={l.anchor} fontSize="11.5" fill="#14201f" stroke="#f3f5f4" strokeWidth="3" paintOrder="stroke">{o.city} <tspan fontWeight="700">{o.count}</tspan></text>
          </g>
        );
      })}
    </svg>
  );
}
