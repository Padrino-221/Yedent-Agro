'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { IconPhone, IconMail, IconSearch, IconMenu2, IconX, IconChevronDown } from '@tabler/icons-react'
import { useSettings } from '@/lib/useSettings'
import { settingValue } from '@/lib/settingsUtils'
import { getSocialLinks } from '@/lib/socials'
import type { SiteSettings } from '@/lib/api'

const navigation = [
  { name: 'Home', href: '/' },
  {
    name: 'About',
    href: '/about',
    children: [
      { name: 'Subsidiaries', href: '/about/subsidiaries' },
      { name: 'Awards', href: '/about/awards' },
    ],
  },
  { name: 'Products', href: '/products' },
  { name: 'Leadership', href: '/departments' },
  { name: 'News & Events', href: '/news' },
  {
    name: 'Contacts',
    href: '/contact',
    children: [
      { name: 'Sales Network', href: '/contact/sales' },
    ],
  },
]

export default function Header({ initialSettings }: { initialSettings?: SiteSettings | null }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [hasScrolled, setHasScrolled] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const { settings } = useSettings(initialSettings)
  const phonePrimary = settingValue(settings, 'phone_primary', '+233 20 816 6021')
  const email = settingValue(settings, 'email', 'info@yedentghana.com')
  const socials = getSocialLinks(settings)
  const logo = settingValue(settings, 'brand_logo_url', '/yedent-logo.png')
  const brandName = settingValue(settings, 'brand_header_name', 'Yedent')
  const brandSubtitle = settingValue(settings, 'brand_header_subtitle', 'Agro Group of Companies')
  const quoteLabel = settingValue(settings, 'header_quote_label', 'Request a quote')
  const productsLabel = settingValue(settings, 'header_products_label', 'Buy products')

  function navigationLabel(item: { href: string; name: string }) {
    return settingValue(settings, `header_nav_${item.href.slice(1).replaceAll('/', '_') || 'home'}`, item.name)
  }

  function isActive(href: string) {
    if (href === '/') return pathname === '/'
    return pathname.startsWith(href)
  }

  const isHome = pathname === '/'

  useEffect(() => {
    function updateScrollPosition() {
      setHasScrolled(window.scrollY > 0)
    }

    updateScrollPosition()
    window.addEventListener('scroll', updateScrollPosition, { passive: true })
    return () => window.removeEventListener('scroll', updateScrollPosition)
  }, [])

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault()
    const q = searchQuery.trim()
    if (!q) return
    router.push(`/search?q=${encodeURIComponent(q)}`)
    setSearchOpen(false)
    setSearchQuery('')
  }

  return (
    <header className={`${isHome ? 'fixed' : 'sticky'} top-0 left-0 right-0 z-50 w-full`}>
      {/* Top contact bar */}
      <div className="bg-[#1c3826] text-white border-b border-white/10">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-12">
          {/* Mobile: compact single row */}
          <div className="lg:hidden flex items-center justify-between py-3">
            <a
              href={`tel:${phonePrimary.replace(/[^0-9+]/g, '')}`}
              className="flex items-center gap-2 text-white/90 min-w-0"
            >
              <IconPhone className="w-4 h-4 text-[#82db58] shrink-0" />
              <span className="text-sm font-medium truncate">{phonePrimary}</span>
            </a>
            <div className="flex items-center text-white/80 shrink-0">
              {socials.map(({ platform, url, Icon }) => (
                <a key={platform} href={url} target="_blank" rel="noreferrer" aria-label={platform} className="flex items-center justify-center w-9 h-9 hover:text-[#82db58] transition-colors">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Desktop: full row */}
          <div className="hidden lg:flex items-center justify-between py-4 text-sm">
            <div className="flex items-center gap-5">
              <a href={`tel:${phonePrimary.replace(/[^0-9+]/g, '')}`} className="flex items-center gap-2 text-white/90 hover:text-[#82db58] transition-colors">
                <IconPhone className="w-4 h-4 text-[#82db58]" />
                <span className="font-medium">{phonePrimary}</span>
              </a>
              <span className="text-white/30">|</span>
              <a href={`mailto:${email}`} className="flex items-center gap-2 text-white/90 hover:text-[#82db58] transition-colors">
                <IconMail className="w-4 h-4 text-[#82db58]" />
                <span className="font-medium">{email}</span>
              </a>
              <span className="text-white/30">|</span>
              <Link href="/contact" className="text-[#82db58] hover:text-white font-bold uppercase tracking-wider text-sm transition-colors">
                {quoteLabel}
              </Link>
            </div>
            <div className="flex items-center gap-4 text-white/80">
              {socials.map(({ platform, url, Icon }) => (
                <a key={platform} href={url} target="_blank" rel="noreferrer" aria-label={platform} className="hover:text-[#82db58] transition-colors">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main navigation */}
      <nav className={`${isHome && !hasScrolled ? 'bg-transparent' : 'bg-[#233F2E]'} border-b border-white/15 text-white px-4 sm:px-8 lg:px-12 py-5 lg:py-6`}>
        <div className="max-w-[1400px] mx-auto flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3.5 shrink-0 group">
            <div className="w-16 h-16 rounded-full overflow-hidden bg-white shrink-0">
              <Image
                src={logo}
                alt=""
                width={64}
                height={64}
                className="w-full h-full object-contain"
                priority
              />
            </div>
            <div className="flex flex-col justify-center font-body">
              <span className="text-3xl font-bold tracking-normal text-white uppercase leading-none" style={{ fontFamily: "'Archivo', sans-serif", letterSpacing: '0.02em' }}>
                {brandName}
              </span>
              <span className="text-[11px] font-bold tracking-widest text-white/80 uppercase mt-1" style={{ fontFamily: "'Archivo Narrow', sans-serif" }}>
                {brandSubtitle}
              </span>
            </div>
          </Link>

          {/* Navigation Links - Desktop */}
          <div className="hidden lg:flex items-center gap-7">
            {navigation.map((item) => {
              const active = isActive(item.href)
              const hasChildren = item.children && item.children.length > 0
              if (!hasChildren) {
                return (
                  <Link
                    key={navigationLabel(item)}
                    href={item.href}
                    className={`text-base font-semibold tracking-wide transition-all py-1 ${
                      active
                        ? 'text-white border-b-2 border-[#82db58]'
                        : 'text-white/90 hover:text-[#82db58]'
                    }`}
                  >
                    {navigationLabel(item)}
                  </Link>
                )
              }
              return (
                <div key={navigationLabel(item)} className="relative group">
                  <Link
                    href={item.href}
                    className={`inline-flex items-center gap-1 text-base font-semibold tracking-wide transition-all py-1 ${
                      active
                        ? 'text-white border-b-2 border-[#82db58]'
                        : 'text-white/90 hover:text-[#82db58]'
                    }`}
                  >
                    {navigationLabel(item)}
                    <IconChevronDown className="w-3.5 h-3.5 text-white/60 group-hover:rotate-180 transition-transform" />
                  </Link>
                  <div className="absolute top-full left-0 pt-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                    <div className="bg-[#12281c] border border-white/10 py-2 min-w-[180px]">
                      {item.children!.map((child) => (
                        <Link
                          key={navigationLabel(child)}
                          href={child.href}
                          className="block px-4 py-2.5 text-sm text-white/85 hover:text-[#82db58] hover:bg-white/5 transition-colors"
                        >
                          {navigationLabel(child)}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Header Right Actions */}
          <div className="hidden lg:flex items-center gap-6">
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="text-white/90 hover:text-[#82db58] transition-colors p-1"
              aria-label="Search"
            >
              <IconSearch className="w-5 h-5" />
            </button>

            <Link
              href="/products"
              className="border border-white/90 text-white hover:bg-white hover:text-[#12281c] font-bold text-sm tracking-wider uppercase px-6 py-3 transition-all duration-200"
            >
              {productsLabel}
            </Link>
          </div>

          {/* Mobile menu hamburger toggle */}
          <button
            type="button"
            className="lg:hidden p-3 text-white/90 hover:text-white"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <IconX className="w-6 h-6" /> : <IconMenu2 className="w-6 h-6" />}
          </button>
        </div>

        {/* Search input bar popup */}
        {searchOpen && (
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="max-w-[1400px] mx-auto mt-3 py-2 px-4 bg-white/10 rounded-md border border-white/20 flex items-center gap-3"
          >
            <IconSearch className="w-4 h-4 text-white/70" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, news, subsidiaries..."
              className="bg-transparent text-white text-sm focus:outline-none w-full placeholder-white/50"
              autoFocus
            />
            <button type="submit" className="text-[#82db58] hover:text-white text-xs font-semibold uppercase tracking-wider whitespace-nowrap">
              Search
            </button>
            <button type="button" onClick={() => setSearchOpen(false)} className="text-white/70 hover:text-white text-xs">
              Close
            </button>
          </form>
        )}

        {/* Mobile menu — full-screen overlay */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 top-0 left-0 z-[60] bg-[#12281c] flex flex-col">
            <div className="flex items-center justify-between px-4 sm:px-8 py-5 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-white shrink-0">
                  <Image
                    src={logo}
                    alt=""
                    width={48}
                    height={48}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex flex-col justify-center font-body">
                  <span className="text-xl font-bold tracking-normal text-white uppercase leading-none" style={{ fontFamily: "'Archivo', sans-serif", letterSpacing: '0.02em' }}>
                    {brandName}
                  </span>
                  <span className="text-[10px] font-bold tracking-widest text-white/80 uppercase mt-1" style={{ fontFamily: "'Archivo Narrow', sans-serif" }}>
                    {brandSubtitle}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-white/90 hover:text-white"
                aria-label="Close menu"
              >
                <IconX className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-8 flex flex-col">
              {navigation.map((item) => {
                const hasChildren = item.children && item.children.length > 0
                return (
                  <div key={navigationLabel(item)}>
                    {hasChildren ? (
                      <>
                        <Link
                          href={item.href}
                          className={`block py-3 px-3 text-base font-semibold rounded ${
                            isActive(item.href) ? 'text-[#82db58] bg-white/10' : 'text-white/90 hover:bg-white/5'
                          }`}
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          {navigationLabel(item)}
                        </Link>
                        <div className="pl-4 flex flex-col gap-1.5 mt-1 mb-3">
                          {item.children!.map((child) => (
                            <Link
                              key={navigationLabel(child)}
                              href={child.href}
                              className="py-2.5 px-3 text-base font-medium text-white/70 hover:text-[#82db58] rounded"
                              onClick={() => setMobileMenuOpen(false)}
                            >
                              {navigationLabel(child)}
                            </Link>
                          ))}
                        </div>
                      </>
                    ) : (
                      <Link
                        href={item.href}
                        className={`block py-3 px-3 text-base font-semibold rounded ${
                          isActive(item.href) ? 'text-[#82db58] bg-white/10' : 'text-white/90 hover:bg-white/5'
                        }`}
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {navigationLabel(item)}
                      </Link>
                    )}
                  </div>
                )
              })}

              <div className="mt-6 pt-4 border-t border-white/10 px-1">
                <Link
                  href="/products"
                  className="w-full block text-center border border-white/90 text-white font-bold text-sm tracking-wider uppercase py-3 px-4"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {productsLabel}
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  )
}
