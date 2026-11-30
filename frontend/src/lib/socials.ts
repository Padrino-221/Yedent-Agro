import {
  type TablerIcon,
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandX,
  IconBrandLinkedin,
  IconBrandYoutube,
  IconBrandTiktok,
  IconBrandWhatsapp,
  IconBrandThreads,
  IconBrandSnapchat,
  IconBrandPinterest,
  IconBrandTelegram,
  IconGlobe,
} from '@tabler/icons-react'

import type { SiteSettings } from './api'
import { settingValue } from './settingsUtils'

export interface SocialLink {
  platform: string
  url: string
  Icon: TablerIcon
}

interface PlatformIcon {
  matcher: RegExp
  Icon: TablerIcon
}

const platformIcons: PlatformIcon[] = [
  { matcher: /facebook/, Icon: IconBrandFacebook },
  { matcher: /instagram/, Icon: IconBrandInstagram },
  { matcher: /(^|\W)x($|\W)|twitter/, Icon: IconBrandX },
  { matcher: /linkedin/, Icon: IconBrandLinkedin },
  { matcher: /youtube/, Icon: IconBrandYoutube },
  { matcher: /tiktok/, Icon: IconBrandTiktok },
  { matcher: /whatsapp/, Icon: IconBrandWhatsapp },
  { matcher: /threads/, Icon: IconBrandThreads },
  { matcher: /snapchat/, Icon: IconBrandSnapchat },
  { matcher: /pinterest/, Icon: IconBrandPinterest },
  { matcher: /telegram/, Icon: IconBrandTelegram },
]

function iconForPlatform(platform: string): TablerIcon {
  const normalized = platform.toLowerCase().trim()
  const match = platformIcons.find((p) => p.matcher.test(normalized))
  return match?.Icon ?? IconGlobe
}

interface SocialRow {
  platform?: string
  url?: string
}

/**
 * Resolve the social links to render.
 *
 * Primary source is the `social_links` JSON array edited in the CMS (Site
 * Settings → Company & Contact → Social media). When that key was never
 * saved yet, falls back to the legacy fixed facebook/instagram/twitter/
 * linkedin keys so existing sites keep showing their icons.
 */
export function getSocialLinks(settings: SiteSettings | null | undefined): SocialLink[] {
  const raw = settings?.['social_links']
  if (raw) {
    try {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        return (parsed as SocialRow[])
          .filter((s) => s.url && s.url.trim())
          .map((s) => ({
            platform: (s.platform || '').trim() || 'Social',
            url: s.url!.trim(),
            Icon: iconForPlatform(s.platform || ''),
          }))
      }
    } catch {
      // fall through to legacy keys
    }
  }

  const legacy = [
    { platform: 'Facebook', url: settingValue(settings, 'facebook_url', 'https://facebook.com') },
    { platform: 'Instagram', url: settingValue(settings, 'instagram_url', 'https://instagram.com') },
    { platform: 'X', url: settingValue(settings, 'twitter_url', 'https://x.com') },
    { platform: 'LinkedIn', url: settingValue(settings, 'linkedin_url', 'https://linkedin.com') },
  ]
  return legacy
    .filter((s) => s.url.trim() !== '')
    .map((s) => ({ platform: s.platform, url: s.url.trim(), Icon: iconForPlatform(s.platform) }))
}
