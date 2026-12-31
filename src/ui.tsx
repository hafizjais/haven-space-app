import { Icon, type IconName } from './icons'
import { useEffect, useState, type ReactNode, type CSSProperties } from 'react'

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div className="modal-bg" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-label={title}>
        <div className="modal-head"><h2>{title}</h2><button className="ghost" onClick={onClose} aria-label="Close">✕</button></div>
        {children}
      </div>
    </div>
  )
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return <label className="field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>
}

export function Alert({ kind = 'error', children }: { kind?: 'error' | 'warn' | 'ok'; children: ReactNode }) {
  return <div className={`alert ${kind}`}>{children}</div>
}

export function Badge({ kind, children }: { kind: 'ok' | 'warn' | 'bad' | 'muted'; children: ReactNode }) {
  return <span className={`badge ${kind}`}>{children}</span>
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/** Month + year picker with previous/next arrows. Years run from 2024 to two years ahead of today (and always include the chosen year). */
export function MonthPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const y = Number(value.slice(0, 4)), m = Number(value.slice(5, 7))
  const set = (yy: number, mm: number) => onChange(`${yy}-${String(mm).padStart(2, '0')}-01`)
  const step = (d: number) => { const t = y * 12 + (m - 1) + d; set(Math.floor(t / 12), t % 12 + 1) }
  const last = Math.max(new Date().getFullYear() + 2, y)
  const years = Array.from({ length: last - Math.min(2024, y) + 1 }, (_, i) => Math.min(2024, y) + i)
  return (
    <div className="monthpick">
      <button type="button" className="mp-arrow" onClick={() => step(-1)} aria-label="Previous month">‹</button>
      <select value={m} onChange={e => set(y, Number(e.target.value))} aria-label="Month">{MONTHS.map((n, i) => <option key={n} value={i + 1}>{n}</option>)}</select>
      <select value={y} onChange={e => set(Number(e.target.value), m)} aria-label="Year">{years.map(n => <option key={n} value={n}>{n}</option>)}</select>
      <button type="button" className="mp-arrow" onClick={() => step(1)} aria-label="Next month">›</button>
    </div>
  )
}

/** wraps an async save: shows errors, disables while busy */
export function useSaver() {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true); setErr(null)
    try { await fn(); return true } catch (e) { setErr((e as Error).message); return false } finally { setBusy(false) }
  }
  return { busy, err, setErr, run }
}

export type Accent = 'teal' | 'blue' | 'amber' | 'violet' | 'pink' | 'green'
export function Stat({ label, value, sub, tone, icon, accent = 'teal' }: { label: string; value: ReactNode; sub?: ReactNode; tone?: 'ok' | 'bad'; icon?: IconName; accent?: Accent }) {
  return <div className={`stat ${tone ?? ''} a-${accent}`}>
    <div className="stat-top"><div className="stat-label">{label}</div>{icon && <span className="stat-ico"><Icon name={icon} size={18} /></span>}</div>
    <div className="stat-value">{value}</div>{sub && <div className="stat-sub">{sub}</div>}
  </div>
}

/** Colour-coded property code, e.g. HS4. Colour comes from the property's position. */
export function PropTag({ code, color }: { code: string; color: string }) {
  return <span className="ptag" style={{ '--pc': color } as CSSProperties}>{code}</span>
}
