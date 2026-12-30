
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Daarul Qurro' Sembalun",
    template: "%s | Daarul Qurro' Sembalun",
  },
  description:
    "Website resmi Yayasan Pendidikan Tahfidz Al-Qur'an Daarul Qurro' Sembalun. Membangun Generasi Qur'ani, Berilmu dan Berakhlak Mulia.",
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
