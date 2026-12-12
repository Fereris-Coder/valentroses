import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ValentRoses · API y portal",
  description: "Monitoreo fitosanitario y control de plagas en ValentRoses (Tabacundo)",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body style={{ margin: 0, background: "#fbfaf7", color: "#1d2321" }}>{children}</body>
    </html>
  );
}
