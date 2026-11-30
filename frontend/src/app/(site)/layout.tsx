import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { getSettings, getSubsidiaries } from '@/lib/api'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, subsidiaries] = await Promise.all([getSettings(), getSubsidiaries().catch(() => [])])

  return (
    <>
      <Header initialSettings={settings} />
      <main>{children}</main>
      <Footer initialSettings={settings} subsidiaries={subsidiaries} />
    </>
  )
}
