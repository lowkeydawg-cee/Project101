import { useCallback, useEffect, useState } from 'react'
import { Link } from 'wouter'
import { supabase } from '@/lib/supabase'
import { whatsappLink } from '@/lib/site'

/**
 * Contact notes and custom quote requests, newest first.
 * Saved by the public forms through submit_inquiry; only the admin can read them.
 */
type InquiryStatus = 'new' | 'replied' | 'closed'
type Inquiry = {
  id: string
  kind: 'Contact' | 'Custom quote'
  name: string
  email: string
  phone: string | null
  message: string
  details: Record<string, string> | null
  file_url: string | null
  status: InquiryStatus
  created_at: string
}

const statusLabel: Record<InquiryStatus, string> = { new: 'New', replied: 'Replied', closed: 'Closed' }

function when(iso: string) {
  return new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

/** Rwandan numbers typed as 07..., +250... or 250... become 2507... for wa.me. */
function waNumber(phone: string) {
  const d = phone.replace(/\D/g, '')
  if (d.startsWith('250')) return d
  if (d.startsWith('0')) return `250${d.slice(1)}`
  return d
}

export function AdminMessages() {
  const [items, setItems] = useState<Inquiry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState<'open' | 'all'>('open')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    let q = supabase.from('inquiries').select('*').order('created_at', { ascending: false }).limit(100)
    if (filter === 'open') q = q.neq('status', 'closed')
    const { data, error: e } = await q
    if (e) setError(e.message)
    setItems((data ?? []) as Inquiry[])
    setLoading(false)
  }, [filter])

  useEffect(() => {
    void load()
  }, [load])

  async function setStatus(id: string, status: InquiryStatus) {
    const { error: e } = await supabase.from('inquiries').update({ status }).eq('id', id)
    if (e) return setError(e.message)
    setItems((cur) => cur.map((i) => (i.id === id ? { ...i, status } : i)).filter((i) => filter === 'all' || i.status !== 'closed'))
  }

  const fresh = items.filter((i) => i.status === 'new').length

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-6">
        <div>
          <Link href="/admin" className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-dim hover:text-ink">
            ← Operations
          </Link>
          <h1 className="mt-3 font-mono text-3xl uppercase tracking-[-0.04em] text-ink">Messages</h1>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-dim">
            {loading ? 'Loading…' : `${fresh} new · ${items.length} shown`}
          </p>
        </div>
        <div className="flex gap-2">
          {(['open', 'all'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] ${
                filter === f ? 'border-ink bg-ink text-void' : 'border-hairline text-ink-dim hover:text-ink'
              }`}
            >
              {f === 'open' ? 'Open' : 'All'}
            </button>
          ))}
          <button
            onClick={() => void load()}
            className="border border-hairline px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-dim hover:text-ink"
          >
            Refresh
          </button>
        </div>
      </div>

      {error && <p role="alert" className="mt-6 text-sm text-red-500">{error}</p>}

      {!loading && items.length === 0 && (
        <p className="mt-10 text-sm text-ink-dim">No messages {filter === 'open' ? 'waiting' : 'yet'}.</p>
      )}

      <ul className="mt-6 flex flex-col gap-4">
        {items.map((m) => (
          <li key={m.id} className={`border p-5 ${m.status === 'new' ? 'border-ink' : 'border-hairline'} bg-panel`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-dim">
                {m.kind} · {when(m.created_at)} · <span className={m.status === 'new' ? 'text-ink' : ''}>{statusLabel[m.status]}</span>
              </p>
              <p className="text-sm text-ink">
                {m.name} · <a className="underline underline-offset-4" href={`mailto:${m.email}`}>{m.email}</a>
                {m.phone && <> · {m.phone}</>}
              </p>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink">{m.message}</p>
            {m.details && Object.keys(m.details).length > 0 && (
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs text-ink-dim">
                {Object.entries(m.details).map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="font-mono uppercase tracking-[0.1em]">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              {m.phone && (
                <a
                  href={whatsappLink().replace(/\d+$/, waNumber(m.phone))}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="border border-hairline px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink hover:bg-ink hover:text-void"
                >
                  WhatsApp
                </a>
              )}
              <a
                href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: your ${m.kind.toLowerCase()} to The Safehouse`)}`}
                className="border border-hairline px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink hover:bg-ink hover:text-void"
              >
                Email
              </a>
              {m.file_url && (
                <a
                  href={m.file_url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="border border-hairline px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink hover:bg-ink hover:text-void"
                >
                  Download file
                </a>
              )}
              {m.status !== 'replied' && (
                <button
                  onClick={() => void setStatus(m.id, 'replied')}
                  className="border border-hairline px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-dim hover:text-ink"
                >
                  Mark replied
                </button>
              )}
              {m.status !== 'closed' ? (
                <button
                  onClick={() => void setStatus(m.id, 'closed')}
                  className="border border-hairline px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-dim hover:text-ink"
                >
                  Close
                </button>
              ) : (
                <button
                  onClick={() => void setStatus(m.id, 'new')}
                  className="border border-hairline px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-dim hover:text-ink"
                >
                  Reopen
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
