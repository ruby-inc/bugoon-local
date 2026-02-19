import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bugoon Local",
  description: "ローカル版バグ報告ダッシュボード",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
