import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import "./globals.scss";

const font = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-main" });

export const metadata: Metadata = {
  title: "Watchpicker",
  description: "Pick something to watch from the streaming services you already pay for.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={font.variable}>
      <body>{children}</body>
    </html>
  );
}
