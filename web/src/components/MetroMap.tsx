"use client";

import { useState } from "react";
import { geoMercator, geoPath } from "d3-geo";
import type { FeatureCollection } from "geojson";
import korea from "@/lib/geo/korea-10m.json";
import type { Bi, OpsEvent } from "@/lib/types";
import { useApp } from "./AppProvider";
import { useOps } from "./OpsProvider";

// 서울·인천·경기 지도 위에 대표 고객의 방한 동선(공항 → 숙소 ⇄ 병원 → 공항)을 날짜별로 그립니다.
// 해안선은 world-atlas 10m(Natural Earth)에서 한반도만 잘라 낸 것이고, 서울 경계와 한강은 대략적인 손 좌표입니다.
// 공항 좌표는 실제 위치, 병원 권역은 지하철역 기준 대략 위치, 호텔과 이동 시간은 예시 값입니다.
type P = [number, number];
const W = 720, H = 500;
const land = korea as unknown as FeatureCollection;
const projection = geoMercator()
  .fitExtent([[0, 0], [W, H]], { type: "MultiPoint", coordinates: [[126.36, 37.22], [127.3, 37.79]] })
  .clipExtent([[-W, -H], [2 * W, 2 * H]]);
const path = geoPath(projection);
const landPath = path(land) ?? "";
const pt = (c: P) => projection(c)!;
// 손 좌표를 꼭짓점 사이 중점으로 잇고 꼭짓점을 제어점으로 써서 부드럽게 그립니다. 확대해도 각지지 않게 하려는 것입니다.
const line = (cs: P[], close = false) => {
  const q = cs.map(pt), f = (v: number[]) => v.map((n) => n.toFixed(1)).join(",");
  const m = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const pts = close ? [...q, q[0], q[1]] : q;
  let d = `M${f(close ? m(q[0], q[1]) : q[0])}`;
  for (let i = 1; i < pts.length - 1; i++) d += `Q${f(pts[i])} ${f(m(pts[i], pts[i + 1]))}`;
  return close ? d + "Z" : d + `L${f(q[q.length - 1])}`;
};

const SEOUL_EDGE: P[] = [[126.764, 37.555], [126.8, 37.588], [126.86, 37.6], [126.9, 37.615], [126.93, 37.64], [126.95, 37.665], [126.98, 37.69], [127.01, 37.7], [127.05, 37.69], [127.09, 37.66], [127.11, 37.62], [127.12, 37.585], [127.16, 37.57], [127.18, 37.55], [127.15, 37.52], [127.14, 37.48], [127.1, 37.46], [127.07, 37.43], [127.03, 37.43], [126.99, 37.44], [126.95, 37.45], [126.9, 37.43], [126.87, 37.46], [126.84, 37.48], [126.82, 37.5], [126.8, 37.52], [126.77, 37.54]];
const HAN: P[] = [[127.3, 37.53], [127.22, 37.56], [127.18, 37.555], [127.12, 37.545], [127.1, 37.53], [127.07, 37.522], [127.03, 37.528], [127.0, 37.515], [126.97, 37.515], [126.94, 37.525], [126.91, 37.54], [126.88, 37.56], [126.83, 37.58], [126.79, 37.6], [126.74, 37.64], [126.68, 37.69], [126.6, 37.73]];
const SEOUL_PATH = line(SEOUL_EDGE, true), HAN_PATH = line(HAN);

const b = (ko: string, id: string): Bi => ({ ko, id });
const CITIES: { name: Bi; c: P }[] = [
  { name: b("수원", "Suwon"), c: [127.0286, 37.2636] },
  { name: b("성남", "Seongnam"), c: [127.1378, 37.42] },
  { name: b("안양", "Anyang"), c: [126.9568, 37.3943] },
  { name: b("고양", "Goyang"), c: [126.832, 37.6584] },
  { name: b("부천", "Bucheon"), c: [126.766, 37.5035] },
  { name: b("김포시", "Kota Gimpo"), c: [126.7156, 37.6153] },
  { name: b("의정부", "Uijeongbu"), c: [127.0338, 37.7381] },
  { name: b("하남", "Hanam"), c: [127.2148, 37.5393] },
  { name: b("인천 시내", "Kota Incheon"), c: [126.7052, 37.4563] },
];
const REGIONS: { name: Bi; c: P }[] = [
  { name: b("서울", "SEOUL"), c: [127.075, 37.64] },
  { name: b("경기도", "GYEONGGI"), c: [127.2, 37.33] },
  { name: b("인천", "INCHEON"), c: [126.58, 37.36] },
];

type AirportId = "ICN" | "GMP";
const AIRPORTS: Record<AirportId, { name: Bi; c: P }> = {
  ICN: { name: b("인천국제공항", "Bandara Incheon"), c: [126.4407, 37.4602] },
  GMP: { name: b("김포국제공항", "Bandara Gimpo"), c: [126.7958, 37.5583] },
};
// 성형외과가 몰린 권역. 좌표는 대표 지하철역 부근이며 개별 병원 위치가 아닙니다.
// min: 평소 교통 기준 공항에서 차로 걸리는 대략 시간(분). 출퇴근 시간에는 더 걸립니다.
type AreaId = "sinsa" | "gangnam" | "cheongdam" | "myeongdong" | "hongdae";
const AREAS: Record<AreaId, { name: Bi; c: P; min: Record<AirportId, number>; named?: string }> = {
  sinsa: { name: b("신사·압구정", "Sinsa·Apgujeong"), c: [127.023, 37.522], min: { ICN: 65, GMP: 40 } },
  gangnam: { name: b("강남역", "Stasiun Gangnam"), c: [127.0276, 37.4979], min: { ICN: 70, GMP: 45 } },
  cheongdam: { name: b("청담", "Cheongdam"), c: [127.0473, 37.5247], min: { ICN: 70, GMP: 45 }, named: "청담여신성형외과의원" },
  myeongdong: { name: b("명동", "Myeongdong"), c: [126.9856, 37.5609], min: { ICN: 60, GMP: 35 }, named: "리엔장의원 (명동)" },
  hongdae: { name: b("홍대", "Hongdae"), c: [126.9237, 37.5568], min: { ICN: 50, GMP: 25 }, named: "리엔장의원 (홍대)" },
};
// 예시 호텔은 병원에서 걸어서 6분(약 500m) 거리에 둡니다.
const hotelOf = (c: P): P => [c[0] + 0.0055, c[1] - 0.0035];

type Stop = "airport" | "hotel" | "clinic";
type Step = { key: string; ids: string[]; legs: [Stop, Stop][] };
const STEPS: Step[] = [
  { key: "arrive", ids: ["f1", "p1", "h1"], legs: [["airport", "hotel"]] },
  { key: "exam", ids: ["e1"], legs: [["hotel", "clinic"]] },
  { key: "surgery", ids: ["p2", "s1"], legs: [["hotel", "clinic"]] },
  { key: "r1", ids: ["r1"], legs: [["hotel", "clinic"]] },
  { key: "r2", ids: ["r2"], legs: [["hotel", "clinic"]] },
  { key: "r3", ids: ["r3"], legs: [["hotel", "clinic"]] },
  { key: "depart", ids: ["p3"], legs: [["hotel", "airport"]] },
];
const ALL_LEGS: [Stop, Stop][] = [["airport", "hotel"], ["hotel", "clinic"], ["hotel", "airport"]];
const dayDiff = (a: string, z: string) => Math.round((Date.parse(a.slice(0, 10)) - Date.parse(z.slice(0, 10))) / 864e5);

export function MetroMap() {
  const { x, L, t } = useApp();
  const { ops } = useOps();
  const [air, setAir] = useState<AirportId>("ICN");
  const [area, setArea] = useState<AreaId>("sinsa");
  const [sel, setSel] = useState<string>("all");

  const ev = new Map<string, OpsEvent>(ops!.events.map((e) => [e.id, e]));
  const surgeryAt = ops!.trip.surgeryAt;
  const steps = STEPS.map((s) => ({ ...s, events: s.ids.map((id) => ev.get(id)).filter((e): e is OpsEvent => !!e) })).filter((s) => s.events.length);
  const cur = steps.find((s) => s.key === sel);
  const legs = cur ? cur.legs : ALL_LEGS;
  const local = !!cur && cur.legs.every((l) => !l.includes("airport"));

  const A = AREAS[area];
  const at: Record<Stop, P> = { airport: AIRPORTS[air].c, clinic: A.c, hotel: hotelOf(A.c) };
  const drive = A.min[air];

  // 병원 근처 이동만 있는 날은 병원 권역으로 확대합니다. k는 확대 배율이고 글자와 선 굵기는 k로 나눠 화면에서 같은 크기를 유지합니다.
  const k = local ? 12 : 1;
  const [cx, cy] = pt(at.clinic);
  const tx = local ? W / 2 - cx * k : 0, ty = local ? H / 2 - cy * k : 0;
  const s = (n: number) => n / k;
  const ease = { transition: "all .6s ease" };

  // 입국 동선은 위쪽, 출국 동선은 아래쪽으로 휘게 해 겹치지 않게 합니다.
  const ctrl = (from: Stop, to: Stop): P => {
    const [x1, y1] = pt(at[from]), [x2, y2] = pt(at[to]);
    const dx = x2 - x1, dy = y2 - y1, bend = -0.16; // 방향이 반대인 출국 동선은 같은 값으로 반대편에 휩니다.
    return [(x1 + x2) / 2 - dy * bend, (y1 + y2) / 2 + dx * bend];
  };
  const mid = (from: Stop, to: Stop): P => {
    const [x1, y1] = pt(at[from]), [x2, y2] = pt(at[to]), c = ctrl(from, to);
    return [0.25 * x1 + 0.5 * c[0] + 0.25 * x2, 0.25 * y1 + 0.5 * c[1] + 0.25 * y2];
  };
  const legPath = (from: Stop, to: Stop) => {
    const [x1, y1] = pt(at[from]), [x2, y2] = pt(at[to]);
    const c = ctrl(from, to);
    return `M${x1},${y1} Q${c[0]},${c[1]} ${x2},${y2}`;
  };
  const legNote = (from: Stop, to: Stop) =>
    from === "hotel" && to === "clinic" ? x("도보 약 6분 (예시)", "jalan kaki ±6 menit (contoh)") : x(`차량 약 ${drive}분`, `mobil ±${drive} menit`);

  const label = (p: P, text: string, o: { dx?: number; dy?: number; size?: number; bold?: boolean; anchor?: "start" | "middle" | "end"; fill?: string } = {}) => {
    const [px, py] = pt(p);
    return (
      <text x={px + s(o.dx ?? 0)} y={py + s(o.dy ?? 0)} textAnchor={o.anchor ?? "start"} fill={o.fill ?? "#14201f"} fontWeight={o.bold ? 700 : 400} stroke="#fff" strokeWidth={s(3)} paintOrder="stroke" style={{ ...ease, fontSize: s(o.size ?? 11.5) }}>{text}</text>
    );
  };
  const pin = (p: P, color: string, r: number, title: string) => {
    const [px, py] = pt(p);
    return <circle cx={px} cy={py} r={s(r)} fill={color} stroke="#fff" strokeWidth={s(2)} style={ease}><title>{title}</title></circle>;
  };

  const seg = "flex flex-wrap gap-1.5";
  const btn = (on: boolean) => `cursor-pointer rounded-full border px-3 py-1 text-[13px] font-semibold ${on ? "border-accent bg-accent text-white" : "border-line bg-white text-ink"}`;
  const cap = "text-[12.5px] text-muted";

  return (
    <div className="ops-card gap-3">
      <div className="grid gap-2 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-x-3">
        <span className="text-[12.5px] font-semibold text-muted">{x("도착 공항", "Bandara tiba")}</span>
        <div className={seg}>{(Object.keys(AIRPORTS) as AirportId[]).map((id) => <button key={id} className={btn(air === id)} onClick={() => setAir(id)}>{L(AIRPORTS[id].name)} ({id})</button>)}</div>
        <span className="text-[12.5px] font-semibold text-muted">{x("병원 권역", "Area klinik")}</span>
        <div className={seg}>{(Object.keys(AREAS) as AreaId[]).map((id) => <button key={id} className={btn(area === id)} onClick={() => setArea(id)}>{L(AREAS[id].name)}</button>)}</div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-[#d9e6ec]" role="img" aria-label={x("서울·수도권 방한 동선 지도", "Peta rute perjalanan di Seoul dan sekitarnya")}>
        <defs>
          <marker id="mm-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="#0f766e" /></marker>
        </defs>
        <g style={{ ...ease, transform: `translate(${tx}px, ${ty}px) scale(${k})` }}>
          <path d={landPath} fill="#fbfbf8" stroke="#b9c7cc" strokeWidth={s(0.8)} style={ease} />
          <path d={SEOUL_PATH} fill="#e3f2f0" stroke="#0f766e" strokeOpacity="0.5" strokeDasharray={`${s(4)} ${s(3)}`} strokeWidth={s(1.2)} style={ease} />
          <path d={HAN_PATH} fill="none" stroke="#a9cbe0" strokeWidth={s(5)} strokeLinecap="round" strokeLinejoin="round" style={ease} />
          {REGIONS.map((r) => <g key={r.name.ko}>{label(r.c, L(r.name), { size: 18, bold: true, anchor: "middle", fill: "#8a9896" })}</g>)}
          {CITIES.map((c) => <g key={c.name.ko}>{pin(c.c, "#b7c1bf", 3, L(c.name))}{label(c.c, L(c.name), { dx: 6, dy: 5, size: 13.5, fill: "#6c7a78" })}</g>)}

          {(Object.keys(AREAS) as AreaId[]).filter((id) => id !== area).map((id) => (
            <g key={id} className="cursor-pointer" onClick={() => setArea(id)}>{pin(AREAS[id].c, "#e8a8b8", 5, L(AREAS[id].name))}{local && label(AREAS[id].c, L(AREAS[id].name), { dx: -8, dy: 5, size: 13.5, anchor: "end", fill: "#9b4a5e" })}</g>
          ))}
          {(Object.keys(AIRPORTS) as AirportId[]).filter((id) => id !== air).map((id) => (
            <g key={id} className="cursor-pointer" onClick={() => setAir(id)}>{pin(AIRPORTS[id].c, "#9aa6a4", 5, L(AIRPORTS[id].name))}{label(AIRPORTS[id].c, `${id}`, { dx: 0, dy: -10, size: 13.5, anchor: "middle", fill: "#6c7a78" })}</g>
          ))}

          {legs.map(([f, to], i) => {
            const d = legPath(f, to);
            const [mx, my] = mid(f, to);
            return (
              <g key={`${f}-${to}-${i}`}>
                <path d={d} fill="none" stroke="#0f766e" strokeWidth={s(3)} strokeLinecap="round" strokeDasharray={f === "hotel" && to === "clinic" ? `${s(1)} ${s(5)}` : undefined} markerEnd="url(#mm-arrow)" style={ease} />
                {f === "hotel" && to === "clinic" && local && (
                  <text x={mx} y={my + s(34)} textAnchor="middle" fill="#0f766e" fontWeight={700} stroke="#fff" strokeWidth={s(4)} paintOrder="stroke" style={{ ...ease, fontSize: s(16) }}>{legNote(f, to)}</text>
                )}
              </g>
            );
          })}

          {pin(at.airport, "#14201f", 8, L(AIRPORTS[air].name))}
          {label(at.airport, `✈ ${L(AIRPORTS[air].name)} (${air})`, { dx: 0, dy: 26, size: 16, bold: true, anchor: "middle" })}
          {/* 공항 이동 시간은 선 위가 아니라 공항 이름 아래에 둡니다. 김포처럼 가까운 공항에서는 선이 짧아 글자가 겹치기 때문입니다. */}
          {!local && label(at.airport, `${!cur ? x("입국·출국", "Tiba & pulang") : cur.key === "depart" ? x("출국", "Pulang") : x("입국", "Tiba")} · ${x(`${L(A.name)}까지 차량 약 ${drive}분`, `ke ${L(A.name)} ±${drive} menit naik mobil`)}`, { dx: 0, dy: 46, size: 14.5, bold: true, anchor: "middle", fill: "#0f766e" })}
          {pin(at.clinic, "#c2185b", 8, L(A.name))}
          {label(at.clinic, `${x("병원", "Klinik")} · ${L(A.name)}`, { dx: 0, dy: -14, size: 16, bold: true, anchor: "middle", fill: "#9b1449" })}
          {pin(at.hotel, "#2a45b8", 6.5, x("병원 근처 호텔 (예시)", "Hotel dekat klinik (contoh)"))}
          {local && label(at.hotel, x("호텔 (예시)", "Hotel (contoh)"), { dx: 10, dy: 5, size: 15, bold: true, fill: "#2a45b8" })}
        </g>
        <g fontSize="13.5" fill="#33403e">
          <rect x={W - 200} y={H - 86} width={192} height={78} rx={8} fill="#fff" fillOpacity="0.92" />
          <circle cx={W - 184} cy={H - 66} r={6} fill="#14201f" /><text x={W - 170} y={H - 61}>{x("도착·출국 공항", "Bandara tiba/pulang")}</text>
          <circle cx={W - 184} cy={H - 46} r={6} fill="#c2185b" /><text x={W - 170} y={H - 41}>{x("집도 병원 권역", "Area klinik operasi")}</text>
          <circle cx={W - 184} cy={H - 26} r={6} fill="#2a45b8" /><text x={W - 170} y={H - 21}>{x("숙소 (예시)", "Penginapan (contoh)")}</text>
        </g>
        {local && <text x={12} y={24} fontSize="15" fontWeight="700" fill="#0f766e">{x("병원 주변 확대", "Diperbesar di sekitar klinik")}</text>}
      </svg>

      <div className={seg}>
        <button className={btn(sel === "all")} onClick={() => setSel("all")}>{x("전체 동선", "Seluruh rute")}</button>
        {steps.map((st) => {
          const d = dayDiff(st.events[0].at, surgeryAt);
          return <button key={st.key} className={btn(sel === st.key)} onClick={() => setSel(st.key)}>{st.events[0].at.slice(5, 10).replace("-", "/")} · {d === 0 ? x("수술일", "Hari operasi") : d < 0 ? `D${d}` : `D+${d}`}</button>;
        })}
      </div>

      <ol className="grid gap-1.5">
        {(cur ? [cur] : steps).map((st) => (
          <li key={st.key} className={`rounded-lg border px-3 py-2 ${cur ? "border-accent bg-accent-soft/50" : "border-line"}`}>
            <p className="text-[12.5px] font-bold text-accent">{st.events[0].at.slice(0, 10)} · {st.legs.map(([f, to]) => `${{ airport: x("공항", "Bandara"), hotel: x("호텔", "Hotel"), clinic: x("병원", "Klinik") }[f]} → ${{ airport: x("공항", "Bandara"), hotel: x("호텔", "Hotel"), clinic: x("병원", "Klinik") }[to]} (${legNote(f, to)})`).join(", ")}</p>
            {st.events.map((e) => (
              <p key={e.id} className="flex flex-wrap items-baseline gap-x-2 text-[13.5px]">
                <span className="tabular-nums text-muted">{e.timeTbd ? x("시간 미정", "jam belum pasti") : e.at.slice(11)}</span>
                <b>{L(e.title)}</b>
                <span className="text-muted">{[L(e.place), e.flightNo].filter(Boolean).join(" · ")}</span>
                <span className={`chip ${e.status} ml-auto`}>{t(e.status)}</span>
              </p>
            ))}
          </li>
        ))}
      </ol>

      {air === "GMP" && <p className="note pending">{x("자카르타 직항은 모두 인천에 도착합니다. 김포 국제선은 일본·중국·대만 일부 노선뿐이라, 이웃 나라를 경유하거나 국내선으로 갈아탈 때만 해당합니다.", "Semua penerbangan langsung dari Jakarta tiba di Incheon. Penerbangan internasional Gimpo hanya beberapa rute ke Jepang, Tiongkok, dan Taiwan, jadi Gimpo hanya relevan bila transit di negara tetangga atau lanjut penerbangan domestik.")}</p>}
      {A.named && <p className={cap}>{x(`이 권역이 이름에 들어간 법무부 지정 성형외과: ${A.named}`, `Klinik yang ditetapkan Kementerian Kehakiman Korea dan namanya memuat area ini: ${A.named}`)}</p>}
      <p className={cap}>{x("공항은 실제 위치이고, 병원 권역은 대표 지하철역 부근의 대략 위치입니다(개별 병원 위치 아님). 호텔 위치와 이동 시간은 평소 교통 기준 예시 값이며, 출퇴근 시간에는 더 걸립니다. 인천공항에서는 공항철도 직통열차로 서울역까지 갈 수도 있지만, 수술 고객은 짐과 회복을 고려해 차량 픽업을 기본으로 둡니다. 시각은 한국 시간(KST)입니다.", "Lokasi bandara adalah lokasi nyata; area klinik adalah perkiraan di sekitar stasiun utama (bukan lokasi klinik tertentu). Lokasi hotel dan waktu tempuh adalah contoh dalam lalu lintas normal dan bisa lebih lama pada jam sibuk. Dari Incheon ada kereta ekspres AREX ke Stasiun Seoul, tetapi untuk pasien operasi jemputan mobil menjadi pilihan utama karena bagasi dan pemulihan. Semua jam dalam KST.")}</p>
    </div>
  );
}
