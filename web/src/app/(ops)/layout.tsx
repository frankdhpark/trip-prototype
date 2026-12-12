import { OpsShell } from "@/components/OpsProvider";
import { DemoBar } from "@/components/ui";

export default function OpsLayout({ children }: { children: React.ReactNode }) {
  return (
    // 화면 높이에 고정된 틀: 가운데 운영 칸만 스크롤되고, 메뉴와 오른쪽 휴대폰은 늘 보입니다.
    <div className="flex h-screen flex-col">
      <DemoBar ops />
      <OpsShell>{children}</OpsShell>
    </div>
  );
}
