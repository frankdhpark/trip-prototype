"use client";

import { notFound, useParams } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import { ChartCard, HBars, WeeklyLine } from "@/components/charts";
import { Bookings, Carry, Clinics, Customers, Delay, Events, Followups, H2, Leads, Requests, Subs } from "@/components/ops-sections";
import { useOps } from "@/components/OpsProvider";
import { MetroMap } from "@/components/MetroMap";
import { OriginMap } from "@/components/OriginMap";
import { FLOW } from "@/lib/stages";

export default function StagePage() {
  const { stage } = useParams<{ stage: string }>();
  const { x, d, L } = useApp();
  const { ops, showCustomer } = useOps();
  const f = FLOW.find((x) => String(x.n) === stage);
  if (!f) notFound();
  if (!ops) return <p className="py-10 text-center text-sm text-muted">…</p>;
  const s = ops.stats;
  const me = s.stages[f.n - 1];
  const prev = f.n > 1 ? s.stages[f.n - 2].reached : null;

  const people = x("명", " orang"), cases = x("건", "");
  const tile = "ops-card gap-0.5";
  const cap = "text-[12.5px] text-muted";
  const unit = "text-sm font-normal text-muted";

  return (
    <>
      <header className="grid gap-1.5">
        <p className="text-[12.5px] font-bold tracking-wide text-accent">{x(`${f.n}단계 / 7`, `Tahap ${f.n} / 7`)}</p>
        <h1 className="text-2xl font-bold">{L(f.title)}</h1>
        <p className="text-sm text-muted">{L(f.desc)}</p>
      </header>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className={tile}><span className={cap}>{x("지금 이 단계", "Di tahap ini sekarang")}</span><b className="text-2xl tabular-nums">{me.count}<span className={unit}>{people}</span></b></div>
        <div className={tile}><span className={cap}>{x("여기까지 온 고객", "Sampai ke tahap ini")}</span><b className="text-2xl tabular-nums">{me.reached}<span className={unit}>{people}{prev ? x(` · 앞 단계의 ${Math.round((me.reached / prev) * 100)}%`, ` · ${Math.round((me.reached / prev) * 100)}% dari tahap sebelumnya`) : ""}</span></b></div>
        <div className={tile}><span className={cap}>{x("처리할 요청", "Permintaan menunggu")}</span><b className="text-2xl tabular-nums">{s.todo[f.n - 1]}<span className={unit}>{cases}</span></b></div>
        <button onClick={() => showCustomer(f.n)} className={`${tile} cursor-pointer text-left`}><span className={cap}>{x("오른쪽 고객 화면에 보기", "Tampilkan di layar pelanggan")} →</span><b className="text-[13.5px] leading-snug text-accent">{L(f.view)}</b></button>
      </div>
      <p className={cap}>{x("인원 수는 가상으로 만든 예시 데이터이며 실제 MyVenus 수치가 아닙니다. 요청 건수는 이 서버에서 실제로 주고받은 값입니다.", "Jumlah pelanggan adalah data contoh fiktif, bukan angka MyVenus yang sebenarnya. Jumlah permintaan adalah nilai yang benar-benar tercatat di server ini.")}</p>

      {f.n === 1 && (
        <div className="grid items-start gap-3 sm:grid-cols-2">
          <ChartCard title={x("유입 경로", "Sumber kedatangan")} note={x("예시 고객 60명", "60 pelanggan contoh")} table={{ head: [x("경로", "Sumber"), x("인원", "Jumlah")], rows: s.channels.map((c) => [d(c.name), c.count]) }}><HBars data={s.channels.map((c) => ({ ...c, name: d(c.name) }))} unit={people} /></ChartCard>
          <ChartCard title={x("주별 문의 수", "Pertanyaan per minggu")} note={x("최근 12주", "12 minggu terakhir")} table={{ head: [x("주차", "Minggu"), x("건수", "Jumlah")], rows: s.weekly.map((w) => [x(`${w.week}주차`, `Mg ${w.week}`), w.count]) }}><WeeklyLine data={s.weekly} /></ChartCard>
          <ChartCard title={x("출발 도시", "Kota asal")} note={x("인도네시아 출발 도시별 예시 고객 수", "Jumlah pelanggan contoh per kota asal di Indonesia")} table={{ head: [x("도시", "Kota"), x("인원", "Jumlah")], rows: s.origins.map((o) => [o.city, o.count]) }}><OriginMap origins={s.origins} /></ChartCard>
          <ChartCard title={x("여정 단계별 도달 인원", "Pelanggan yang mencapai tiap tahap")} note={x("각 단계까지 온 고객 · 첫 단계 대비 비율", "Pelanggan yang sampai ke tiap tahap · rasio terhadap tahap pertama")} table={{ head: [x("단계", "Tahap"), x("인원", "Jumlah")], rows: s.stages.map((g) => [d(g.name), g.reached]) }}><HBars data={s.stages.map((g) => ({ name: d(g.name), count: g.reached }))} share unit={people} /></ChartCard>
        </div>
      )}
      {f.n === 2 && (
        <>
          <Events title={x("상담 일정", "Jadwal konsultasi")} pick={(e) => e.type === "consult"} />
          <Clinics />
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <ChartCard title={x("상담에서 자주 나오는 문의", "Pertanyaan yang sering muncul")} note={x("최근 12주 예시 문의", "Pertanyaan contoh, 12 minggu terakhir")} table={{ head: [x("유형", "Jenis"), x("건수", "Jumlah")], rows: s.inquiryTypes.map((q) => [d(q.name), q.count]) }}><HBars data={s.inquiryTypes.map((q) => ({ ...q, name: d(q.name) }))} unit={cases} /></ChartCard>
          </div>
        </>
      )}
      {f.n === 3 && (
        <>
          <H2>{x("서울·수도권 방한 동선", "Rute perjalanan di Seoul dan sekitarnya")}</H2>
          <MetroMap />
          <Events title={x("확정한 방한 일정", "Jadwal perjalanan yang sudah ditetapkan")} pick={(e) => !e.id.startsWith("x-") && !e.id.startsWith("l-") && e.type !== "consult"} />
          <Bookings cat="hotel" />
          <Requests pickup={false} />
        </>
      )}
      {f.n === 4 && (
        <>
          <Events title={x("입국부터 수술까지", "Dari kedatangan sampai operasi")} pick={(e) => ["f1", "p1", "h1", "e1", "p2", "s1"].includes(e.id)} />
          <Requests pickup />
        </>
      )}
      {f.n === 5 && (
        <>
          <Delay />
          <Events title={x("경과 확인과 회복 중 일정", "Kontrol dan jadwal selama pemulihan")} pick={(e) => ["r1", "r2", "r3"].includes(e.id) || e.id.startsWith("x-") || e.id.startsWith("l-")} />
          <Bookings cat="trip" />
          <Leads />
        </>
      )}
      {f.n === 6 && (
        <>
          <Events title={x("귀국 일정", "Jadwal pulang")} pick={(e) => e.id === "p3"} />
          <Bookings cat="gift" />
          <Followups />
          <Carry home />
        </>
      )}
      {f.n === 7 && (
        <>
          <Carry home={false} />
          <Subs />
        </>
      )}

      <Customers stage={f.n} />
    </>
  );
}
