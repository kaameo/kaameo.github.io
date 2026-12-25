import type { Metadata } from "next";
import type { ReactNode } from "react";
import { GoogleAnalytics } from "@next/third-parties/google";
import AudioPlayerProvider from "@/components/AudioPlayerProvider";
import Header from "@/components/Header";
import SiteDock from "@/components/SiteDock";
import { site } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.defaultTitle, template: `%s | ${site.title}` },
  description: site.description,
  authors: [{ name: site.author, url: site.url }],
  creator: site.author,
  publisher: site.author,
  category: "technology",
  keywords: [
    "홍진수",
    "kaameo",
    "백엔드 엔지니어",
    "Backend Engineer",
    "Go",
    "Java",
    "Spring Boot",
    "NestJS",
    "PostgreSQL",
    "Kafka",
    "Kubernetes",
    "AWS EKS",
    "분산 시스템",
    "기술 블로그",
  ],
  alternates: {
    types: {
      "application/rss+xml": "/rss.xml",
      "text/plain": "/llms.txt",
    },
  },
  openGraph: {
    siteName: site.title,
    locale: site.locale,
    type: "website",
    url: `${site.url}/`,
    title: site.defaultTitle,
    description: site.description,
    images: [{ url: site.ogImage, width: 1200, height: 630, alt: site.defaultTitle }],
  },
  twitter: {
    card: "summary_large_image",
    title: site.defaultTitle,
    description: site.description,
    images: [site.ogImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

// 첫 화면이 그려지기 전에 저장된 테마(없으면 라이트)를 <html>에 적용해 깜빡임을 막는다.
const themeScript = `(function(){try{var t=localStorage.getItem('theme');document.documentElement.dataset.theme=t==='dark'?'dark':'light'}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link
          rel="stylesheet"
          crossOrigin=""
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&display=swap"
        />
      </head>
      <body>
        <AudioPlayerProvider>
          <Header />
          <main className="page">
            <div className="container">{children}</div>
          </main>
          <SiteDock />
        </AudioPlayerProvider>
      </body>
      {site.gaId && <GoogleAnalytics gaId={site.gaId} />}
    </html>
  );
}
