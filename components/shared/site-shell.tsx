"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import { usePathname } from "next/navigation"

import { SiteNavbar } from "@/components/shared/site-navbar"
import { SiteFooter } from "@/components/shared/site-footer"

const SiteNavbarMenuContext = createContext(false)

export function useSiteNavbarMenuOpen() {
  return useContext(SiteNavbarMenuContext)
}

export function SiteShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()
  const isDashboard = pathname.startsWith("/dashboard")

  return (
    <SiteNavbarMenuContext.Provider value={isDashboard ? false : menuOpen}>
      {!isDashboard && <SiteNavbar onMenuOpenChange={setMenuOpen} />}
      {children}
      {!isDashboard && <SiteFooter />}
    </SiteNavbarMenuContext.Provider>
  )
}
