'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { adminApi, AuthError } from '@/lib/admin-api'
import { useAuth } from '@/lib/admin-auth'
import { PageHeader, Loading, ErrorState } from '@/components/admin/ui'
import {
  PiPackageDuotone,
  PiSquaresFourDuotone,
  PiShieldCheckDuotone,
  PiMapPinDuotone,
  PiTrophyDuotone,
  PiImagesDuotone,
  PiHandshakeDuotone,
  PiCrownDuotone,
  PiNewspaperDuotone,
  PiPlusDuotone,
  PiArrowSquareOutDuotone,
} from 'react-icons/pi'

interface Counts {
  products: number
  productsPublished: number
  subsidiaries: number
  departments: number
  salesReps: number
  awards: number
  heroSlides: number
  partners: number
  leaders: number
  news: number
  users: number
}

export default function AdminDashboardPage() {
  const router = useRouter()
  const { user, isGroupAdmin } = useAuth()
  const [counts, setCounts] = useState<Partial<Counts> | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const [products, subsidiaries, departments, salesReps, awards, heroSlides, partners, leaders, news] = await Promise.allSettled([
        adminApi.products.list(),
        adminApi.subsidiaries.list(),
        adminApi.departments.list(),
        adminApi.salesReps.list(),
        adminApi.awards.list(),
        adminApi.heroSlides.list(),
        adminApi.partners.list(),
        adminApi.leaders.list(),
        adminApi.news.list(),
      ])
      const users = isGroupAdmin ? await Promise.allSettled([adminApi.users.list()]) : []
      const failure = [products, subsidiaries, departments, salesReps, awards, heroSlides, partners, leaders, news, ...users]
        .find((result) => result.status === 'rejected' && result.reason instanceof AuthError)
      if (failure?.status === 'rejected') throw failure.reason
      const count = (result?: PromiseSettledResult<unknown[]>) =>
        result?.status === 'fulfilled' ? result.value.length : undefined
      setError(null)
      setCounts({
        products: count(products),
        productsPublished: products.status === 'fulfilled' ? products.value.filter((p) => p.is_published).length : undefined,
        subsidiaries: count(subsidiaries),
        departments: count(departments),
        salesReps: count(salesReps),
        awards: count(awards),
        heroSlides: count(heroSlides),
        partners: count(partners),
        leaders: count(leaders),
        news: count(news),
        users: count(users[0]),
      })
    } catch (err) {
      if (err instanceof AuthError) {
        router.replace('/admin/login')
        return
      }
      setError(err instanceof Error ? err.message : 'Failed to load dashboard')
    }
  }, [router, isGroupAdmin])

  useEffect(() => {
    let active = true
    queueMicrotask(() => { if (active) void load() })
    return () => { active = false }
  }, [load])

  const cards = [
    { label: 'Products', value: counts?.products, sub: counts?.productsPublished === undefined ? undefined : `${counts.productsPublished} published`, href: '/admin/products', icon: PiPackageDuotone },
    { label: 'Subsidiaries', value: counts?.subsidiaries, href: '/admin/subsidiaries', icon: PiSquaresFourDuotone },
    { label: 'Departments', value: counts?.departments, href: '/admin/departments', icon: PiShieldCheckDuotone },
    { label: 'Sales Reps', value: counts?.salesReps, href: '/admin/sales-reps', icon: PiMapPinDuotone },
    { label: 'Awards', value: counts?.awards, href: '/admin/awards', icon: PiTrophyDuotone },
    { label: 'Hero Slides', value: counts?.heroSlides, href: '/admin/hero-slides', icon: PiImagesDuotone },
    { label: 'Partners', value: counts?.partners, href: '/admin/partners', icon: PiHandshakeDuotone },
    { label: 'Leadership', value: counts?.leaders, href: '/admin/leadership', icon: PiCrownDuotone },
    { label: 'News & Events', value: counts?.news, href: '/admin/news', icon: PiNewspaperDuotone },
    ...(isGroupAdmin ? [{ label: 'Admin Users', value: counts?.users, href: '/admin/users', icon: PiShieldCheckDuotone }] : []),
  ]

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user?.full_name?.split(' ')[0] ?? 'Admin'}`}
        description="Manage all the content that powers the Yedent Agro website."
        actions={
          <Link href="/" target="_blank" className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border border-dark/25 text-dark rounded hover:bg-dark hover:text-white">
            <PiArrowSquareOutDuotone className="w-4 h-4" /> View live site
          </Link>
        }
      />

      {error && !counts && <ErrorState message={error} onRetry={load} />}
      {!counts && !error && <Loading />}

      {counts && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            {cards.map((c) => (
              <Link
                key={c.label}
                href={c.href}
                className="bg-white border border-dark/10 rounded-lg p-5 hover:border-dark/30"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-dark/45 text-xs font-semibold uppercase tracking-wide">{c.label}</span>
                  <c.icon className="w-5 h-5 text-lime-700" />
                </div>
                <p className={c.value === undefined ? "text-sm text-dark/60" : "text-3xl font-bold text-dark leading-none"}>{c.value ?? 'Unavailable'}</p>
                {c.sub && <p className="text-xs text-dark/45 mt-1.5">{c.sub}</p>}
              </Link>
            ))}
          </div>

          <div className="bg-white border border-dark/10 rounded-lg p-6">
            <h2 className="text-lg font-bold text-dark mb-4">Quick actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { label: 'Add a product', href: '/admin/products/new' },
                { label: 'Add a news story', href: '/admin/news/new' },
                { label: 'Add a hero slide', href: '/admin/hero-slides/new' },
                { label: 'Update site settings', href: '/admin/settings' },
                { label: 'Add a sales rep', href: '/admin/sales-reps/new' },
                { label: 'Add a partner', href: '/admin/partners/new' },
                { label: 'Add a leader', href: '/admin/leadership/new' },
                { label: 'Add an award', href: '/admin/awards/new' },
              ].map((a) => (
                <Link
                  key={a.href}
                  href={a.href}
                  className="inline-flex items-center justify-between gap-2 px-4 py-3 rounded border border-dark/15 text-sm font-semibold text-dark hover:border-lime-700 hover:bg-lime-50"
                >
                  {a.label}
                  <PiPlusDuotone className="w-4 h-4 text-lime-700" />
                </Link>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}