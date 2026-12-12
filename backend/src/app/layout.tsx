import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ValentRoses · Portal",
  description: "Monitoreo fitosanitario y control de plagas en ValentRoses (Tabacundo)",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
