"use client";

import { CLINICS, CLINIC_SOURCE } from "@/lib/clinics";
import { methodName } from "@/lib/policy";
import { LEVELS, RULES } from "@/lib/seed";
import type { OpsView } from "@/lib/types";
import { useApp } from "./AppProvider";
import { useOps } from "./OpsProvider";

// 운영 화면의 단계별 화면이 조합해 쓰는 구역들입니다. 문구는 x(한국어, 인도네시아어)로 고릅니다.
const at = (s: string) => s.replace("T", " ");
function useFmt() {
  const { x, lang } = useApp();
  return {
    won: (n: number) => "₩" + n.toLocaleString(lang === "ko" ? "ko-KR" : "id-ID"),
    wait: (n: number) => x(` · 대기 ${n}건`, ` · ${n} menunggu`),
    preview: x("[WhatsApp 발송 미리보기]", "[Pratinjau pesan WhatsApp]"),
    memo: x("고객에게 보낼 한 줄 (인도네시아어)", "Satu kalimat untuk pelanggan (bahasa Indonesia)"),
  };
}
const Done = ({ ok, label }: { ok: boolean; label: string }) => <p className={`chip w-max ${ok ? "confirmed" : "done"}`}>{label}</p>;
const Preview = ({ text }: { text?: string }) => <pre className="wa-prev">{useFmt().preview}{"\n"}{text}</pre>;
export const Empty = ({ children }: { children: React.ReactNode }) => <p className="text-sm text-muted">{children}</p>;
export const H2 = ({ children, n }: { children: React.ReactNode; n?: number }) => {
  const { wait } = useFmt();
  return <h2 className="mt-2.5 text-base font-bold">{children}{n !== undefined && <span className="font-normal text-muted">{wait(n)}</span>}</h2>;
};
const Buttons = ({ children }: { children: React.ReactNode }) => <div className="flex flex-wrap gap-2">{children}</div>;
const Sub = ({ children }: { children: React.ReactNode }) => <span className="text-[12.5px] font-normal text-muted"> · {children}</span>;

// 이 단계에 머물러 있는 예시 CRM 고객. 다음 단계로 넘기면 좌측 메뉴의 인원이 함께 바뀝니다.
export function Customers({ stage }: { stage: number }) {
  const { x, d } = useApp();
  const { ops, patch } = useOps();
  const list = ops!.customers.filter((c) => c.stage === stage - 1);
  const shown = list.slice(0, 6);
  const th = "font-semibold";
  return (
    <>
      <H2>{x(`이 단계의 고객 ${list.length}명`, `${list.length} pelanggan di tahap ini`)}<Sub>{x("가상 CRM 데이터", "data CRM fiktif")}</Sub></H2>
      {list.length === 0 ? <Empty>{x("이 단계에 있는 고객이 없습니다.", "Tidak ada pelanggan di tahap ini.")}</Empty> : (
        <div className="ops-card overflow-x-auto">
          <table className="w-full text-left text-[13.5px] whitespace-nowrap [&_td]:pr-3 [&_th]:pr-3">
            <thead className="text-muted"><tr><th className={`py-1 ${th}`}>{x("고객", "Pelanggan")}</th><th className={th}>{x("출발 도시", "Kota asal")}</th><th className={th}>{x("유입 경로", "Sumber")}</th><th className={th}>{x("관심 분야", "Minat")}</th><th /></tr></thead>
            <tbody>
              {shown.map((c) => (
                <tr key={c.id} className="border-t border-line">
                  <td className="py-1.5 tabular-nums">{x("고객", "Pelanggan")} {String(c.id).padStart(3, "0")}</td><td>{c.origin}</td><td>{d(c.channel)}</td><td>{d(c.interest)}</td>
                  <td className="text-right">{stage < 7 && <button className="cursor-pointer whitespace-nowrap text-accent underline" onClick={() => patch("/api/customers", { id: c.id })}>{x("다음 단계로", "Ke tahap berikutnya")} →</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length > shown.length && <p className="text-[12.5px] text-muted">{x(`외 ${list.length - shown.length}명`, `dan ${list.length - shown.length} lainnya`)}</p>}
        </div>
      )}
    </>
  );
}

// 대표 예시 고객의 일정표. pick으로 이 단계에 해당하는 일정만 고릅니다.
export function Events({ title, pick }: { title: string; pick: (e: OpsView["events"][number]) => boolean }) {
  const { x, L, t } = useApp();
  const { ops } = useOps();
  const list = ops!.events.filter(pick);
  return (
    <>
      <H2>{title}<Sub>{ops!.customer} ({L(ops!.procedure)})</Sub></H2>
      {list.length === 0 ? <Empty>{x("해당하는 일정이 없습니다.", "Tidak ada jadwal yang sesuai.")}</Empty> : (
        <div className="ops-card overflow-x-auto">
          <table className="w-full text-left text-[13.5px]">
            <tbody>
              {list.map((e) => (
                <tr key={e.id} className="border-t border-line first:border-t-0">
                  <td className="py-1.5 pr-3 align-top whitespace-nowrap tabular-nums">{e.at.slice(0, 10)}<span className="block text-muted">{e.timeTbd ? x("시간 미정", "jam belum pasti") : e.at.slice(11)}</span></td>
                  <td className="py-1.5 pr-3 align-top"><b>{L(e.title)}</b><span className="block text-muted">{[L(e.place), L(e.who), e.flightNo, L(e.vehicle)].filter(Boolean).join(" · ")}</span></td>
                  <td className="py-1.5 text-right align-top"><span className={`chip ${e.status}`}>{t(e.status)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-[12.5px] text-muted">{x("시각은 한국 시간(KST) 기준입니다.", "Semua jam dalam waktu Korea (KST).")}</p>
        </div>
      )}
    </>
  );
}

export function Requests({ pickup }: { pickup: boolean }) {
  const { x, L } = useApp();
  const { ops, submit } = useOps();
  const { memo } = useFmt();
  const kind = { flight: x("항공편 변경", "Ganti penerbangan"), time: x("시간 조정", "Ubah jam"), companion: x("동행 인원 변경", "Ubah jumlah pendamping") };
  const list = ops!.requests.filter((r) => (r.eventType === "pickup") === pickup);
  return (
    <>
      <H2 n={list.filter((r) => r.status === "open").length}>{pickup ? x("픽업·항공 변경 요청", "Permintaan ubah jemputan & penerbangan") : x("일정 조정 요청", "Permintaan penyesuaian jadwal")}</H2>
      {list.length === 0 && <Empty>{x("아직 없습니다.", "Belum ada.")} {pickup ? x("고객 화면의 픽업 상세에서 변경 요청을 보내 보세요.", "Coba kirim permintaan perubahan dari detail jemputan di layar pelanggan.") : x("고객 화면의 검사·상담 일정 상세에서 시간 조정을 요청하면 여기에 들어옵니다.", "Permintaan ubah jam dari detail jadwal pemeriksaan di layar pelanggan akan masuk ke sini.")}</Empty>}
      {list.map((r) => {
        const body = (
          <>
            <p><b>{ops!.customer}</b> · {L(r.title)} · {x("현재", "sekarang")} {at(r.baseAt)} KST</p>
            <p>{x("요청", "Permintaan")}: <b>{kind[r.kind]}</b>{r.flightNo && ` · ${x("새 항공편", "penerbangan baru")} ${r.flightNo}`}{r.newAt && ` · ${r.kind === "flight" ? x("새 도착/출발", "tiba/berangkat baru") : x("희망", "diminta")} ${at(r.newAt)} KST`}{r.kind === "companion" && r.companions !== "" && ` · ${x(`동행 ${r.companions}명`, `${r.companions} pendamping`)}`}</p>
            {r.note && <p className="text-muted">{x("메모", "Catatan")}: {r.note}</p>}
          </>
        );
        return r.status === "open" ? (
          <form key={r.id} className="ops-card" onSubmit={submit("/api/requests", { id: r.id })}>
            {body}
            <label className="field">{x("확정할 시각 (KST)", "Jam yang dipastikan (KST)")}<input type="datetime-local" name="at" defaultValue={r.currentAt} required /></label>
            <label className="field">{memo}<input name="memo" placeholder="Jemputan disesuaikan dengan penerbangan baru." /></label>
            <Buttons><button className="btn btn-primary w-auto" value="approve">{x("변경 반영", "Terapkan perubahan")}</button><button className="btn btn-ghost w-auto" value="keep" formNoValidate>{x("현 일정 유지", "Tetap jadwal semula")}</button></Buttons>
          </form>
        ) : (
          <div key={r.id} className="ops-card">{body}<Done ok={r.status === "approved"} label={r.status === "approved" ? x("반영 완료", "Sudah diterapkan") : x("현 일정 유지", "Tetap jadwal semula")} /><Preview text={r.message} /></div>
        );
      })}
    </>
  );
}

export function Bookings({ cat }: { cat: "hotel" | "trip" | "gift" }) {
  const { x, L } = useApp();
  const { ops, submit } = useOps();
  const { won, memo } = useFmt();
  const CAT = {
    hotel: [x("호텔 예약 요청", "Permintaan pemesanan hotel"), x("출국 6일 전 시점의 호텔 추천", "rekomendasi hotel, 6 hari sebelum berangkat")],
    trip: [x("회복 중 나들이 예약 요청", "Permintaan pemesanan jalan-jalan saat pemulihan"), x("회복 4일차 시점의 나들이 추천", "rekomendasi jalan-jalan, hari ke-4 pemulihan")],
    gift: [x("기념품 예약 요청", "Permintaan pemesanan oleh-oleh"), x("귀국 2일 전 시점의 기념품 추천", "rekomendasi oleh-oleh, 2 hari sebelum pulang")],
  };
  const list = ops!.bookings.filter((b) => b.cat === cat);
  return (
    <>
      <H2 n={list.filter((b) => b.entry.status === "requested").length}>{CAT[cat][0]}</H2>
      {list.length === 0 && <Empty>{x(`아직 없습니다. 고객 화면(${CAT[cat][1]})에서 일정에 담고 예약을 요청해 보세요.`, `Belum ada. Di layar pelanggan (${CAT[cat][1]}), tambahkan ke jadwal lalu minta pemesanan.`)}</Empty>}
      {list.map((b) => {
        const amount = won(b.entry.amount ?? 0);
        const body = (
          <>
            <p><b>{L(b.name)}</b> · {at(b.at)} KST · {L(b.unit)}</p>
            <p className="text-muted">{x("안내 가격", "Harga panduan")} {won(b.price)}{cat === "trip" && ` · ${x(`수술 후 ${b.dayAfter}일차`, `hari ke-${b.dayAfter} setelah operasi`)}`}</p>
            {b.locked && <p className="note pending">{x("회복 지연이 반영되어 지금은 이 날짜에 권하지 않는 활동입니다. 고객과 다시 확인하세요.", "Karena keterlambatan pemulihan, aktivitas ini sekarang tidak disarankan pada tanggal tersebut. Konfirmasi lagi dengan pelanggan.")}</p>}
          </>
        );
        return b.entry.status === "requested" ? (
          <form key={b.id} className="ops-card" onSubmit={submit("/api/bookings", { itemId: b.id })}>
            {body}
            <label className="field">{x("확정 금액 (KRW)", "Jumlah pasti (KRW)")}<input type="number" name="amount" min={0} step={1000} defaultValue={b.price} required /></label>
            <label className="field">{memo}<input name="memo" /></label>
            <Buttons><button className="btn btn-primary w-auto" value="offer">{x("결제 링크 발송", "Kirim tautan pembayaran")}</button><button className="btn btn-ghost w-auto" value="decline" formNoValidate>{x("예약 불가 안내", "Beri tahu tidak tersedia")}</button></Buttons>
          </form>
        ) : (
          <div key={b.id} className="ops-card">{body}<Done ok={b.entry.status !== "declined" && b.entry.status !== "refunded"} label={{ payable: `${x("결제 대기", "Menunggu pembayaran")} · ${amount}`, paid: `${x("결제 완료", "Sudah dibayar")} · ${amount} · ${methodName(b.entry.method)} · ${b.entry.receipt}`, declined: x("예약 불가 안내", "Tidak tersedia"), refunded: `${x("고객 취소", "Dibatalkan pelanggan")} · ${x("환불", "refund")} ${won(b.entry.refund ?? 0)} / ${amount}` }[b.entry.status as "payable" | "paid" | "declined" | "refunded"]} /><Preview text={b.entry.message} /></div>
        );
      })}
    </>
  );
}

export function Delay() {
  const { x, L } = useApp();
  const { ops, patch } = useOps();
  return (
    <>
      <H2>{x("회복 단계와 지연", "Tahap pemulihan dan keterlambatan")}</H2>
      <div className="ops-card">
        <p><b>{ops!.customer}</b> · {L(ops!.procedure)}</p>
        <label className="field">{x("병원이 알려 온 회복 지연 일수", "Keterlambatan pemulihan menurut klinik")}
          <select className="w-max" value={ops!.delay} onChange={(e) => patch("/api/ops", { delay: Number(e.target.value) })}>
            {Array.from({ length: 8 }, (_, i) => <option key={i} value={i}>{i === 0 ? x("지연 없음", "Tidak terlambat") : x(`${i}일 지연`, `Terlambat ${i} hari`)}</option>)}
          </select>
        </label>
        <table className="w-full text-left text-[13.5px]">
          <thead className="text-muted"><tr><th className="py-1 font-semibold">{x("수술 후 경과", "Setelah operasi")}</th><th className="font-semibold">{x("권하는 활동", "Aktivitas yang disarankan")}</th></tr></thead>
          <tbody>
            {RULES.map((r) => (
              <tr key={r.from} className="border-t border-line">
                <td className="py-1.5">{r.to >= 99 ? x(`${r.from}일차부터`, `mulai hari ke-${r.from}`) : x(`${r.from}~${r.to}일차`, `hari ke-${r.from}–${r.to}`)}</td>
                <td>{r.level === 0 ? x("휴식 (나들이 추천 안 함)", "Istirahat (tanpa rekomendasi jalan-jalan)") : x(`${LEVELS[r.level].ko}까지`, `sampai ${LEVELS[r.level].id}`)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-[12.5px] text-muted">{x("지연 일수만큼 경과 일수를 늦춰 계산하므로, 값을 바꾸면 나들이 추천의 잠금과 시술 가능 날짜가 바로 다시 계산됩니다. 이 규칙은 의학적 근거가 없는 예시 값이며 실제 값은 병원이 정해야 합니다.", "Hari pemulihan dihitung mundur sebanyak hari keterlambatan, sehingga rekomendasi jalan-jalan dan tanggal perawatan langsung dihitung ulang. Aturan ini hanya contoh tanpa dasar medis; nilai sebenarnya harus ditentukan klinik.")}</p>
      </div>
    </>
  );
}

export function Leads() {
  const { x, L } = useApp();
  const { ops, submit } = useOps();
  const { won, memo } = useFmt();
  const list = ops!.leads;
  return (
    <>
      <H2 n={list.filter((l) => l.lead.status === "requested").length}>{x("파트너 병원 시술 상담 요청", "Permintaan konsultasi perawatan klinik partner")}</H2>
      {list.length === 0 && <Empty>{x("아직 없습니다. 고객 화면의 시술 목록에서 상담을 요청해 보세요.", "Belum ada. Coba minta konsultasi dari daftar perawatan di layar pelanggan.")}</Empty>}
      {list.map((l) => {
        const body = (
          <>
            <p><b>{L(l.name)}</b> · {L(l.hospital)} {l.same ? x("(집도 병원)", "(klinik operasi)") : x("(다른 병원)", "(klinik lain)")}</p>
            <p className="text-muted">{x("희망일", "Tanggal diminta")} {l.lead.date} · {x(`수술 후 ${l.dayAfter}일차`, `hari ke-${l.dayAfter} setelah operasi`)} · {x("안내 가격", "Harga panduan")} {won(l.min)} – {won(l.max)}</p>
          </>
        );
        return l.lead.status === "requested" ? (
          <form key={l.id} className="ops-card" onSubmit={submit("/api/leads", { productId: l.id })}>
            {body}
            {!l.same && <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="crossChecked" className="mt-1" /> {x("집도 병원에 병행 가능 여부를 확인했습니다 (체크해야 견적을 보낼 수 있습니다)", "Sudah dikonfirmasi ke klinik operasi bahwa tindakan ini boleh dilakukan (wajib dicentang sebelum mengirim penawaran)")}</label>}
            <label className="field">{x("확정 일시 (KST)", "Tanggal dan jam pasti (KST)")}<input type="datetime-local" name="at" defaultValue={`${l.lead.date}T14:00`} required /></label>
            <label className="field">{x("견적 금액 (KRW)", "Total penawaran (KRW)")}<input type="number" name="amount" min={0} step={1000} defaultValue={l.min} required /></label>
            <label className="field">{x("예약금 (KRW)", "Deposit (KRW)")}<input type="number" name="deposit" min={0} step={1000} defaultValue={Math.round((l.min * 0.2) / 1000) * 1000} required /></label>
            <label className="field">{memo}<input name="memo" /></label>
            <Buttons><button className="btn btn-primary w-auto" value="quote">{x("견적 발송", "Kirim penawaran")}</button><button className="btn btn-ghost w-auto" value="decline" formNoValidate>{x("이번 방문에는 불가 안내", "Tidak bisa pada kunjungan ini")}</button></Buttons>
          </form>
        ) : (
          <div key={l.id} className="ops-card">{body}<Done ok={l.lead.status !== "declined" && l.lead.status !== "refunded"} label={{ quoted: x("견적 발송 · 고객 수락 대기", "Penawaran terkirim · menunggu persetujuan"), booked: `${x("예약 확정 · 예약금 결제 완료", "Pemesanan pasti · deposit dibayar")} · ${methodName(l.lead.method)}`, declined: x("불가 안내", "Tidak tersedia"), refunded: `${x("고객 취소 · 예약금 환불", "Dibatalkan · refund deposit")} ${won(l.lead.refund ?? 0)}` }[l.lead.status as "quoted" | "booked" | "declined" | "refunded"]} /><Preview text={l.lead.message} /></div>
        );
      })}
    </>
  );
}

export function Followups() {
  const { x, d, L } = useApp();
  const { ops, patch } = useOps();
  return (
    <>
      <H2>{x("귀국 후 확인 일정", "Jadwal pemeriksaan setelah pulang")}</H2>
      <div className="ops-card">
        <p><b>{ops!.customer}</b> · {L(ops!.procedure)}</p>
        {ops!.followups.map((f) => (
          <label key={f.id} className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={f.done} onChange={(e) => patch("/api/followups", { id: f.id, done: e.target.checked })} /><span className={f.done ? "text-muted line-through" : ""}>{d(f.label)}</span></label>
        ))}
        <p className="text-[12.5px] text-muted">{x("확인 시점은 예시 값입니다. 지금은 운영팀 체크 목록만 있고, 고객 화면에는 아직 나타나지 않습니다.", "Waktu pemeriksaan hanya contoh. Saat ini baru berupa daftar periksa tim operasional dan belum muncul di layar pelanggan.")}</p>
      </div>
    </>
  );
}

// 이번 체류에서 날짜가 맞지 않은 상품. home이면 귀국 후 현지 클리닉으로, 아니면 다음 방문 제안으로 보냅니다.
export function Carry({ home }: { home: boolean }) {
  const { x, L } = useApp();
  const { ops } = useOps();
  const list = ops!.carry.filter((p) => p.home === home);
  return (
    <>
      <H2>{home ? x("인도네시아 클리닉으로 이어 갈 관리", "Perawatan yang dilanjutkan di klinik Indonesia") : x("다음 방문 때 제안할 시술", "Perawatan untuk ditawarkan pada kunjungan berikutnya")}</H2>
      {list.length === 0 ? <Empty>{x("해당하는 상품이 없습니다. 회복 지연을 늘리면 체류 중 날짜가 사라지는 상품이 여기로 옵니다.", "Tidak ada produk yang sesuai. Jika keterlambatan pemulihan ditambah, produk yang tidak lagi punya tanggal selama masa tinggal akan muncul di sini.")}</Empty> : (
        <div className="ops-card">
          {list.map((p) => <p key={p.id}><b>{L(p.name)}</b> · {L(p.hospital)}<span className="block text-muted">{x(`수술 후 최소 ${p.minDays}일이 지나야 해서 이번 체류에는 가능한 날짜가 없습니다.`, `Perlu minimal ${p.minDays} hari setelah operasi, jadi tidak ada tanggal yang cocok selama masa tinggal ini.`)}</span></p>)}
          <p className="text-[12.5px] text-muted">{home ? x("고객 화면에는 귀국 후 현지 클리닉 안내 문구와 문의 버튼만 있습니다. 실제 인계 화면은 아직 없습니다.", "Di layar pelanggan baru ada teks panduan klinik lokal dan tombol tanya. Layar serah terima yang sebenarnya belum ada.") : x("제안 발송 기능은 아직 없습니다.", "Fitur kirim penawaran belum ada.")}</p>
        </div>
      )}
    </>
  );
}

export function Subs() {
  const { x } = useApp();
  const { ops, patch } = useOps();
  const { won } = useFmt();
  return (
    <>
      <H2 n={ops!.subs.filter((s) => s.status === "review").length}>{x("파트너 병원 상품 검수", "Peninjauan produk klinik partner")}</H2>
      {ops!.subs.length === 0 && <Empty>{x("아직 없습니다. 좌측 아래의 병원용 상품 등록 양식에서 상품을 올려 보세요. 승인하면 고객의 시술 목록에 나타납니다.", "Belum ada. Coba daftarkan produk lewat formulir produk untuk klinik di kiri bawah. Setelah disetujui, produk muncul di daftar perawatan pelanggan.")}</Empty>}
      {ops!.subs.map((s, index) => (
        <div key={index} className="ops-card">
          <p><b>{x(s.nameKo, s.nameId)}</b> ({x(s.nameId, s.nameKo)}) · {s.hospital}</p>
          <p className="text-muted">{x(`${s.minutes}분 · 수술 후 최소 ${s.minDays}일`, `${s.minutes} menit · minimal ${s.minDays} hari setelah operasi`)} · {won(s.min)} – {won(s.max)}</p>
          {s.status === "review" ? (
            <Buttons><button className="btn btn-primary w-auto" onClick={() => patch("/api/products", { index, status: "approved" })}>{x("승인하고 노출", "Setujui dan tampilkan")}</button><button className="btn btn-ghost w-auto" onClick={() => patch("/api/products", { index, status: "rejected" })}>{x("반려", "Tolak")}</button></Buttons>
          ) : <Done ok={s.status === "approved"} label={s.status === "approved" ? x("노출 중", "Ditampilkan") : x("반려", "Ditolak")} />}
        </div>
      ))}
    </>
  );
}

// 외국인 환자 유치 실적으로 정부 지정을 받은 실제 성형외과 목록. 이 구역만 예시가 아닌 공개 자료입니다.
export function Clinics() {
  const { x } = useApp();
  const region = { "서울": "Seoul", "부산": "Busan", "대구": "Daegu", "제주": "Jeju" };
  const th = "font-semibold";
  return (
    <>
      <H2>{x(`외국인 환자 유치 우수 성형외과 ${CLINICS.length}곳`, `${CLINICS.length} klinik bedah plastik unggulan untuk pasien asing`)}<Sub>{x("실제 공개 자료", "data publik nyata")}</Sub></H2>
      <div className="ops-card">
        <p className="text-[13.5px]">{x(`법무부가 지정한 「2026 의료관광 우수 유치기관」 112곳 가운데 진료과목이 성형외과인 기관입니다. 지정 기간은 ${CLINIC_SOURCE.period}입니다.`, `Klinik dengan bidang bedah plastik di antara 112 "Lembaga Unggulan Wisata Medis 2026" yang ditetapkan Kementerian Kehakiman Korea. Masa penetapan: ${CLINIC_SOURCE.period}`)}</p>
        <ul className="grid list-disc gap-1 pl-5 text-[13px] text-muted">
          <li>{x("신청 자격: 최근 1년간 외국인 환자 진료 실적 500건 이상. 불법체류율, 유치 실적, 비자 불허율을 심사해 지정합니다.", "Syarat: minimal 500 layanan pasien asing dalam 1 tahun terakhir. Penilaian mencakup tingkat overstay, jumlah pasien, dan tingkat penolakan visa.")}</li>
          <li>{x("지정 혜택: 3일 이내 전자비자, 재정 입증 서류 생략, 동반 간병인 범위 확대.", "Manfaat: e-visa dalam 3 hari, tanpa bukti keuangan, dan cakupan pendamping yang lebih luas.")}</li>
          <li>{x("기관별 환자 수는 공개되지 않아 순위가 아니며, 나열 순서는 법무부 자료 그대로입니다. MyVenus의 제휴 여부와는 관계가 없습니다.", "Jumlah pasien per klinik tidak dipublikasikan, jadi ini bukan peringkat; urutan mengikuti dokumen resmi. Tidak menunjukkan kemitraan dengan MyVenus.")}</li>
        </ul>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13.5px]">
            <thead className="text-muted"><tr><th className={`py-1 ${th}`}>{x("기관명 (법무부 표기)", "Nama (sesuai dokumen resmi)")}</th><th className={th}>{x("지역", "Wilayah")}</th><th className={`text-right ${th}`}>{x("지정 이력", "Riwayat")}</th></tr></thead>
            <tbody>
              {CLINICS.map((c) => (
                <tr key={c.name} className="border-t border-line">
                  <td className="py-1.5 font-semibold">{c.name}</td>
                  <td>{x(c.region, region[c.region])}</td>
                  <td className="text-right"><span className={`chip ${c.again ? "confirmed" : "draft"}`}>{c.again ? x("2025·2026 연속", "2025 & 2026") : x("2026 신규", "Baru 2026")}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[12.5px] text-muted">{x("출처: 법무부 보도자료(2026. 9. 21.) 붙임 2, 2025년 지정 현황(2025. 9. 22.)과 대조.", "Sumber: siaran pers Kementerian Kehakiman Korea (21 Sep 2026), lampiran 2; dibandingkan dengan daftar 2025 (22 Sep 2025).")} <a className="text-accent underline" href={CLINIC_SOURCE.url} target="_blank" rel="noreferrer">{x("원문 보기", "Lihat dokumen")} ↗</a></p>
      </div>
    </>
  );
}
