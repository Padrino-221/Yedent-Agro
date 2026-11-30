'use client'

import type { FormEvent, ReactNode } from 'react'

export default function ContactForm({ email, children }: { email: string; children: ReactNode }) {
  function openEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const subject = encodeURIComponent(String(fields.get('subject') ?? ''))
    const body = encodeURIComponent(`${fields.get('message') ?? ''}

From ${fields.get('name') ?? ''} <${fields.get('email') ?? ''}>`)
    const recipient = email.split('@').map(encodeURIComponent).join('@')
    window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`
  }

  return <form className="space-y-4" onSubmit={openEmail}>{children}</form>
}
