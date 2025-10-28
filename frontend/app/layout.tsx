import "./globals.css";
import { Inter } from "next/font/google";
import "@shared/config/env";

const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter" });

export const metadata = { 
  title: "ZipTaxi — закажи поездку",
  description: "Закажите такси быстро и удобно",
  keywords: "такси, заказ такси, поездка, транспорт",
  authors: [{ name: "ZipTaxi" }],
  robots: "index, follow",
  openGraph: {
    title: "ZipTaxi — закажи поездку",
    description: "Закажите такси быстро и удобно",
    type: "website",
  }
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  userScalable: false,
  maximumScale: 1
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={inter.variable}>
      <head>
        <meta httpEquiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://mapgl.2gis.com https://unpkg.com 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://*.2gis.com; connect-src 'self' https://*.2gis.com https://unpkg.com http://localhost:3001; worker-src blob:; frame-src https://*.2gis.com;" />
        <meta name="referrer" content="no-referrer-when-downgrade" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <script defer src="https://mapgl.2gis.com/api/js/v1"></script>
      </head>
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
