import { Geist, Geist_Mono } from "next/font/google"

import "./globals.css"
import { FeastoraToaster } from "@/components/shared/feastora-toaster"
import { PendingSaveHandler } from "@/components/shared/pending-save-handler"
import { ThemeProvider } from "@/components/shared/theme-provider"
import { SiteShell } from "@/components/shared/site-shell"
import { cn } from "@/lib/shared/utils"

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        geist.variable
      )}
    >
      <body>
        <ThemeProvider>
          <FeastoraToaster />
          <PendingSaveHandler />
          <SiteShell>{children}</SiteShell>
        </ThemeProvider>
      </body>
    </html>
  )
}
