import type { Metadata } from "next";
import { Public_Sans, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const sans = Public_Sans({ subsets: ["latin"], variable: "--f-sans" });
const serif = Source_Serif_4({ subsets: ["latin"], variable: "--f-serif" });

export const metadata: Metadata = { title: "Asistente SGSI · ISO/IEC 27001" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${sans.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
