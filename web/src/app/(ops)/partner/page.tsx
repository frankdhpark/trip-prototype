"use client";

import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { useOps } from "@/components/OpsProvider";

export default function PartnerPage() {
  const { send, toast, x } = useApp();
  const LABEL = { review: x("검수 중", "Sedang ditinjau"), approved: x("노출 중", "Ditampilkan"), rejected: x("반려", "Ditolak") };
  const { ops, reload } = useOps();
  const subs = ops?.subs ?? [];

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (await send("/api/products", "POST", Object.fromEntries(new FormData(form)))) { form.reset(); toast(x("등록했습니다. 운영팀 검수 뒤 노출됩니다.", "Terdaftar. Akan ditampilkan setelah ditinjau tim operasional.")); }
    await reload();
  };

  return (
    <>
      <h1 className="text-2xl font-bold">{x("파트너 병원 상품 등록", "Pendaftaran produk klinik partner")}</h1>
      <p className="text-sm text-muted">{x("병원 담당자가 MyVenus 고객에게 안내할 상품을 올리는 양식입니다. 운영팀이 검수한 뒤 고객 화면에 노출됩니다. 예시 화면이므로 실제 병원명과 가격을 넣지 마세요.", "Formulir bagi staf klinik untuk mendaftarkan produk yang ditawarkan kepada pelanggan MyVenus. Produk tampil di layar pelanggan setelah ditinjau tim operasional. Ini layar contoh, jangan isi nama klinik atau harga yang sebenarnya.")}</p>
      <form className="ops-card" onSubmit={submit}>
        <label className="field">{x("병원명", "Nama klinik")}<input name="hospital" required placeholder={x("파트너 병원 C (예시)", "Klinik partner C (contoh)")} /></label>
        <label className="field">{x("시술명 (한국어)", "Nama perawatan (bahasa Korea)")}<input name="nameKo" required /></label>
        <label className="field">{x("시술명 (인도네시아어)", "Nama perawatan (bahasa Indonesia)")}<input name="nameId" required /></label>
        <label className="field">{x("소요 시간 (분)", "Durasi (menit)")}<input type="number" name="minutes" min={5} step={5} defaultValue={30} required /></label>
        <label className="field">{x("회복 기간", "Masa pemulihan")}<select name="down"><option value="none">{x("회복 기간 없음", "Tanpa masa pemulihan")}</option><option value="short">{x("회복 1~2일", "Pemulihan 1–2 hari")}</option><option value="long">{x("회복 3일 이상", "Pemulihan 3 hari atau lebih")}</option></select></label>
        <label className="field">{x("수술 후 최소 경과 일수: 이 일수가 지나지 않은 고객에게는 날짜가 표시되지 않습니다", "Minimal hari setelah operasi: tanggal tidak ditampilkan kepada pelanggan yang belum melewati jumlah hari ini")}<input type="number" name="minDays" min={0} defaultValue={5} required /></label>
        <label className="field">{x("가격 범위 최소 (KRW)", "Harga minimum (KRW)")}<input type="number" name="min" min={0} step={1000} required /></label>
        <label className="field">{x("가격 범위 최대 (KRW)", "Harga maksimum (KRW)")}<input type="number" name="max" min={0} step={1000} required /></label>
        <button className="btn btn-primary w-auto justify-self-start" type="submit">{x("등록", "Daftarkan")}</button>
      </form>
      <h2 className="mt-2.5 text-base font-bold">{x(`등록한 상품 ${subs.length}건`, `${subs.length} produk terdaftar`)}</h2>
      {subs.length === 0 && <p className="text-sm text-muted">{x("아직 없습니다.", "Belum ada.")}</p>}
      {subs.map((sub, i) => (
        <div key={i} className="ops-card"><p><b>{x(sub.nameKo, sub.nameId)}</b> · {sub.hospital}</p><p className={`chip w-max ${sub.status === "approved" ? "confirmed" : sub.status === "review" ? "pending" : "done"}`}>{LABEL[sub.status]}</p></div>
      ))}
      <p><Link href="/ops/7" className="text-accent">{x("검수 화면(7단계)으로", "Ke layar peninjauan (tahap 7)")} →</Link></p>
    </>
  );
}
