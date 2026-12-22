"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

import { SiteNavbar } from "@/components/shared/site-navbar"
import { SiteFooter } from "@/components/shared/site-footer"

const SiteNavbarMenuContext = createContext(false)

export function useSiteNavbarMenuOpen() {
  return useContext(SiteNavbarMenuContext)
}

export function SiteShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <SiteNavbarMenuContext.Provider value={menuOpen}>
      <SiteNavbar onMenuOpenChange={setMenuOpen} />
      {children}
      <SiteFooter />
    </SiteNavbarMenuContext.Provider>
  )
}
