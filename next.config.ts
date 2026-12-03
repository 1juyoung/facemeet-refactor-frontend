import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 표정 분석 라이브러리는 브라우저에서만 쓴다. 서버 빌드에 넣으면 Node용 파일(tfjs-node 필요)을 찾다가 실패하므로 제외.
  serverExternalPackages: ["@vladmandic/face-api"],
};

export default nextConfig;
