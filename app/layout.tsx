
import type { Metadata } from "next";
import "./globals.css";

const siteUrl = "https://daarul-qurro-sembalun.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "Daarul Qurro' Sembalun",
    template: "%s | Daarul Qurro' Sembalun",
  },

  description:
    "Website resmi Yayasan Pendidikan Tahfidz Al-Qur'an Daarul Qurro' Sembalun. Membangun Generasi Qur'ani, Berilmu dan Berakhlak Mulia.",

  applicationName: "Daarul Qurro' Sembalun",

  openGraph: {
    title: "Daarul Qurro' Sembalun",
    description:
      "Membangun Generasi Qur'ani, Berilmu dan Berakhlak Mulia.",
    url: siteUrl,
    siteName: "Daarul Qurro' Sembalun",
    locale: "id_ID",
    type: "website",
    images: [
      {
        url: "/foto-utama.jpg",
        width: 1200,
        height: 630,
        alt: "Lingkungan Yayasan Daarul Qurro' Sembalun",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Daarul Qurro' Sembalun",
    description:
      "Membangun Generasi Qur'ani, Berilmu dan Berakhlak Mulia.",
    images: ["/foto-utama.jpg"],
  },

  icons: {
    icon: "/logo-daarul-qurro.jpg",
    shortcut: "/logo-daarul-qurro.jpg",
    apple: "/logo-daarul-qurro.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
