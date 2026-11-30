'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/lib/admin-auth'
import { Dropdown } from './dropdown'
import {
  PiLayoutDuotone,
  PiPackageDuotone,
  PiSquaresFourDuotone,
  PiUsersDuotone,
  PiMapPinDuotone,
  PiTrophyDuotone,
  PiImagesDuotone,
  PiNewspaperDuotone,
  PiHandshakeDuotone,
  PiCrownDuotone,
  PiGearDuotone,
  PiSignOutDuotone,
  PiArrowSquareOutDuotone,
  PiListDuotone,
  PiXDuotone,
  PiShieldCheckDuotone,
  PiCaretDownDuotone,
} from 'react-icons/pi'

const nav = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: PiLayoutDuotone },
  { name: 'Products', href: '/admin/products', icon: PiPackageDuotone },
  { name: 'Subsidiaries', href: '/admin/subsidiaries', icon: PiSquaresFourDuotone },
  { name: 'Departments', href: '/admin/departments', icon: PiShieldCheckDuotone },
  { name: 'Sales Reps', href: '/admin/sales-reps', icon: PiMapPinDuotone },
  { name: 'Awards', href: '/admin/awards', icon: PiTrophyDuotone },
  { name: 'Hero Slides', href: '/admin/hero-slides', icon: PiImagesDuotone },
  { name: 'Partners', href: '/admin/partners', icon: PiHandshakeDuotone },
  { name: 'Leadership', href: '/admin/leadership', icon: PiCrownDuotone },
  { name: 'News & Events', href: '/admin/news', icon: PiNewspaperDuotone },
  { name: 'Site Settings', href: '/admin/settings', icon: PiGearDuotone },
  { name: 'Users', href: '/admin/users', icon: PiUsersDuotone, groupAdminOnly: true },
]

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout, isGroupAdmin } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const sidebarDialog = useRef<HTMLDialogElement>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  function closeSidebar() {
    sidebarDialog.current?.close()
    setSidebarOpen(false)
  }

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)')
    function closeOnDesktop() {
      if (desktop.matches) closeSidebar()
    }
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [])

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/admin/login')
    }
  }, [loading, user, router])

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <span className="w-6 h-6 border-2 border-dark/20 border-t-dark rounded-full animate-spin" />
      </div>
    )
  }

  const initials = (user.full_name || user.email)
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const sidebar = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-white/10">
        <Link href="/admin/dashboard" className="flex items-center gap-3" onClick={closeSidebar}>
          <div className="w-9 h-9 rounded-full bg-white overflow-hidden flex items-center justify-center shrink-0">
            <Image
              src="/yedent-logo.png"
              alt="Yedent Agro Group Logo"
              width={36}
              height={36}
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-none uppercase tracking-wide">Yedent CMS</p>
            <p className="text-white/50 text-[11px] mt-1">Content Management</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {nav
          .filter((item) => !item.groupAdminOnly || isGroupAdmin)
          .map((item) => {
            const active = pathname === item.href || (item.href !== '/admin/dashboard' && pathname.startsWith(item.href))
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeSidebar}
                className={`flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium ${
                  active ? 'bg-lime text-dark font-semibold' : 'text-white/75 hover:text-white hover:bg-white/10'
                }`}
              >
                <item.icon className="w-5 h-5 shrink-0" />
                {item.name}
              </Link>
            )
          })}
      </nav>

      <div className="px-3 py-4 border-t border-white/10">
        <Dropdown
          align="left"
          label="User menu"
          trigger={
            <span className="w-full flex items-center gap-3 px-1.5 py-2 rounded hover:bg-white/10">
              <span className="w-9 h-9 rounded-full bg-lime flex items-center justify-center text-dark font-bold text-xs shrink-0">
                {initials}
              </span>
              <span className="min-w-0 flex-1 text-left">
                <span className="block text-white text-sm font-semibold truncate">{user.full_name}</span>
                <span className="block text-white/50 text-xs capitalize">{user.role.replace('_', ' ')}</span>
              </span>
              <PiCaretDownDuotone className="w-4 h-4 text-white/40 shrink-0" />
            </span>
          }
          items={[
            {
              label: 'View live site',
              icon: <PiArrowSquareOutDuotone className="w-4 h-4" />,
              onClick: () => window.open('/', '_blank'),
            },
            { divider: true },
            {
              label: 'Sign out',
              icon: <PiSignOutDuotone className="w-4 h-4" />,
              danger: true,
              onClick: logout,
            },
          ]}
        />
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#f3f1ec]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 bg-dark z-40">{sidebar}</aside>

      {/* Mobile sidebar */}
      <dialog
        id="admin-mobile-navigation"
        ref={sidebarDialog}
        onClose={() => setSidebarOpen(false)}
        onClick={(event) => { if (event.target === event.currentTarget) closeSidebar() }}
        aria-label="Admin navigation"
        className="lg:hidden m-0 max-h-none h-dvh w-72 max-w-[90vw] overflow-visible bg-dark p-0 backdrop:bg-black/50"
      >
        <div className="relative h-full">
          <button type="button" onClick={closeSidebar} aria-label="Close navigation" className="absolute right-2 top-2 z-10 rounded p-2 text-white hover:bg-white/10">
            <PiXDuotone className="h-5 w-5" />
          </button>
          {sidebar}
        </div>
      </dialog>

      {/* Main column */}
      <div className="lg:pl-64">
        {/* Mobile topbar */}
        <div className="lg:hidden sticky top-0 z-30 bg-dark text-white px-4 py-3 flex items-center justify-between">
          <Link href="/admin/dashboard" className="font-bold uppercase tracking-wide text-sm">
            Yedent CMS
          </Link>
          <button
            type="button"
            onClick={() => { sidebarDialog.current?.showModal(); setSidebarOpen(true) }}
            className="p-1.5"
            aria-label="Open navigation"
            aria-controls="admin-mobile-navigation"
            aria-expanded={sidebarOpen}
          >
            <PiListDuotone className="w-5 h-5" />
          </button>
        </div>

        <main className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-8">{children}</main>
      </div>
    </div>
  )
}