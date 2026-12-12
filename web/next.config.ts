import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 서버 배포용: .next/standalone 에 실행에 필요한 파일만 모읍니다.
  output: "standalone",
};

export default nextConfig;
