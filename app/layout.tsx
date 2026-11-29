import type { Metadata } from "next";
import { DM_Serif_Display, Inter } from "next/font/google";
import "./globals.css";

// Texto en Inter, títulos en DM Serif Display: las mismas letras en cualquier móvil.
const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
const serif = DM_Serif_Display({ subsets: ["latin"], weight: "400", display: "swap", variable: "--font-serif-display" });

export const metadata: Metadata = {
  title: "Peluquería Codi · Pide tu cita",
  description: "Reserva tu cita en Peluquería Codi: elige servicio, día y hora libre desde el móvil.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${inter.variable} ${serif.variable}`}>
      <body className="min-h-screen bg-stone-50 font-sans text-stone-900 antialiased">{children}</body>
    </html>
  );
}
