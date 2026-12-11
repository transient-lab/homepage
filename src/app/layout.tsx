import type { Metadata } from "next";
import "./globals.css";
import GrowthTracker from "../components/growth-tracker";

export const metadata: Metadata = {
  title: "Transient Lab | Make change in the music industry.",
  description:
    "Transient Lab은 인간의 창작과 협업을 지원하는 오디오 소프트웨어를 개발합니다.",
  keywords: ["Transient Lab", "MixLab", "음원 제작", "오디오 소프트웨어", "음악 협업"],
  metadataBase: new URL("https://www.transientlab.kr"),
  openGraph: {
    title: "Transient Lab | Make change in the music industry.",
    description: "인간의 창작과 협업을 지원하는 오디오 소프트웨어를 개발합니다.",
    siteName: "Transient Lab",
    locale: "ko_KR",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Transient Lab" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Transient Lab | Make change in the music industry.",
    description: "인간의 창작과 협업을 지원하는 오디오 소프트웨어를 개발합니다.",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/favicon.png", type: "image/png" },
    ],
    apple: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.min.css"
        />
      </head>
      <body className="antialiased"><GrowthTracker />{children}</body>
    </html>
  );
}
