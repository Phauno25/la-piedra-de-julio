import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "La Piedra de Julio",
  description:
    "Prode familiar para adivinar el dia exacto en que Julio despide la piedra.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  )
}
