import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CalMemo — 달력 메모",
  description: "심플하고 강력한 달력 메모 서비스",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className="bg-gray-50 text-gray-900 min-h-screen">{children}</body>
    </html>
  );
}
