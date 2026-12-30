'use client'

import { useEffect, useMemo, useState } from 'react'

type Harmony = 'analogous' | 'complementary' | 'triadic' | 'monochrome'
type Lang = 'en' | 'ar'
type Saved = { id: string; name: string; colours: string[]; share_code: string; created_at: number }

const dict = {
  en: {
    tagline: 'palettes, checked',
    base: 'Base colour',
    harmony: 'Harmony',
    analogous: 'Analogous',
    complementary: 'Complementary',
    triadic: 'Triadic',
    monochrome: 'Monochrome',
    copy: 'Copy',
    copied: 'Copied',
    contrast: 'Contrast',
    text: 'Text',
    background: 'Background',
    ratio: 'ratio',
    pass: 'AA',
    aaa: 'AAA',
    fail: 'Fails AA',
    largeOnly: 'AA large only',
    save: 'Save palette',
    saved: 'Saved palettes',
    savedOk: 'Saved',
    share: 'Copy share link',
    empty: 'Nothing saved yet.',
    name: 'Palette name',
    theme: 'Theme',
    lang: 'Language',
    hint: 'Click any swatch to copy its hex.'
  },
  ar: {
    tagline: 'بالِتات متأكدين منها',
    base: 'اللون الأساسي',
    harmony: 'التناسق',
    analogous: 'متجاور',
    complementary: 'متكامل',
    triadic: 'ثلاثي',
    monochrome: 'لون واحد',
    copy: 'انسخ',
    copied: 'اتنسخ',
    contrast: 'التباين',
    text: 'النص',
    background: 'الخلفية',
    ratio: 'النسبة',
    pass: 'AA',
    aaa: 'AAA',
    fail: 'مش معدي AA',
    largeOnly: 'AA للنص الكبير بس',
    save: 'احفظ البالِت',
    saved: 'البالِتات المحفوظة',
    savedOk: 'اتحفظ',
    share: 'انسخ لينك المشاركة',
    empty: 'مفيش حاجة محفوظة.',
    name: 'اسم البالِت',
    theme: 'الوضع',
    lang: 'اللغة',
    hint: 'دوس على أي لون ينسخ الكود بتاعه.'
  }
}

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v))

function hexToRgb(hex: string) {
  const clean = hex.replace('#', '')
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16)
  }
}

function rgbToHex(r: number, g: number, b: number) {
  const to = (v: number) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')
  return `#${to(r)}${to(g)}${to(b)}`
}

function hexToHsl(hex: string) {
  const { r, g, b } = hexToRgb(hex)
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  let h = 0
  let s = 0
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6
    else if (max === gn) h = ((bn - rn) / d + 2) / 6
    else h = ((rn - gn) / d + 4) / 6
  }
  return { h: h * 360, s, l }
}

function hslToHex(h: number, s: number, l: number) {
  const hue = ((h % 360) + 360) % 360
  const sn = clamp(s)
  const ln = clamp(l)
  const c = (1 - Math.abs(2 * ln - 1)) * sn
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1))
  const m = ln - c / 2
  let r = 0
  let g = 0
  let b = 0
  if (hue < 60) [r, g, b] = [c, x, 0]
  else if (hue < 120) [r, g, b] = [x, c, 0]
  else if (hue < 180) [r, g, b] = [0, c, x]
  else if (hue < 240) [r, g, b] = [0, x, c]
  else if (hue < 300) [r, g, b] = [x, 0, c]
  else [r, g, b] = [c, 0, x]
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255)
}

function luminance(hex: string) {
  const { r, g, b } = hexToRgb(hex)
  const channel = (v: number) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

function contrast(a: string, b: string) {
  const la = luminance(a)
  const lb = luminance(b)
  const ratio = (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
  return Math.round(ratio * 100) / 100
}

function palette(base: string, harmony: Harmony) {
  const { h, s, l } = hexToHsl(base)
  const out: string[] = []
  if (harmony === 'analogous') {
    out.push(hslToHex(h - 30, s, clamp(l * 0.8)))
    out.push(hslToHex(h - 15, s, l))
    out.push(base)
    out.push(hslToHex(h + 15, s, l))
    out.push(hslToHex(h + 30, s, clamp(l * 1.1)))
  } else if (harmony === 'complementary') {
    out.push(hslToHex(h, s, clamp(l * 0.55)))
    out.push(base)
    out.push(hslToHex(h, s * 0.55, clamp(l * 1.35)))
    out.push(hslToHex(h + 180, s, l))
    out.push(hslToHex(h + 180, s, clamp(l * 1.4)))
  } else if (harmony === 'triadic') {
    out.push(base)
    out.push(hslToHex(h + 120, s, l))
    out.push(hslToHex(h + 240, s, l))
    out.push(hslToHex(h, s * 0.4, clamp(l * 1.5)))
    out.push(hslToHex(h, s * 0.25, clamp(l * 0.35)))
  } else {
    out.push(hslToHex(h, s * 0.35, clamp(l * 1.6)))
    out.push(hslToHex(h, s * 0.6, clamp(l * 1.25)))
    out.push(base)
    out.push(hslToHex(h, s, clamp(l * 0.72)))
    out.push(hslToHex(h, s * 0.9, clamp(l * 0.45)))
  }
  return out.map((c) => c.toLowerCase())
}

const uid = () => Math.random().toString(36).slice(2, 12)

function getOwner() {
  const key = 'tint.owner'
  let owner = localStorage.getItem(key)
  if (!owner) {
    owner = `${uid()}${uid()}`
    localStorage.setItem(key, owner)
  }
  return owner
}

export default function TintApp() {
  const [lang, setLang] = useState<Lang>('en')
  const [base, setBase] = useState('#2f5bd7')
  const [harmony, setHarmony] = useState<Harmony>('analogous')
  const [fg, setFg] = useState(0)
  const [bg, setBg] = useState(4)
  const [saved, setSaved] = useState<Saved[]>([])
  const [name, setName] = useState('')
  const [copied, setCopied] = useState<string | null>(null)
  const owner = useMemo(() => (typeof window === 'undefined' ? '' : getOwner()), [])

  const t = (k: keyof (typeof dict)['en']) => dict[lang][k]
  const colours = useMemo(() => palette(base, harmony), [base, harmony])
  const ratio = contrast(colours[fg] ?? base, colours[bg] ?? '#ffffff')

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])

  useEffect(() => {
    void (async () => {
      const res = await fetch('/api/palettes', { headers: { 'x-owner': owner } })
      if (!res.ok) return
      const data = (await res.json()) as { palettes: Saved[] }
      setSaved(data.palettes)
    })()
  }, [owner])

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(value)
      window.setTimeout(() => setCopied(null), 1500)
    } catch {
      /* ignore */
    }
  }

  const save = async () => {
    const res = await fetch('/api/palettes', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-owner': owner },
      body: JSON.stringify({ name: name || 'Palette', colours })
    })
    if (!res.ok) return
    const created = (await res.json()) as Saved
    setSaved((cur) => [created, ...cur])
    setName('')
    await copy(`${window.location.origin}/p/${created.share_code}`)
  }

  const verdict = ratio >= 7 ? t('aaa') : ratio >= 4.5 ? t('pass') : ratio >= 3 ? t('largeOnly') : t('fail')
  const verdictColor = ratio >= 4.5 ? '#0f7a52' : ratio >= 3 ? '#8a5a00' : '#b3261e'

  return (
    <div className="min-h-screen">
      <div className="mx-auto w-full max-w-[1120px] px-4 pb-14 pt-5 md:px-8">
        <header className="flex items-center justify-between">
          <div className="flex items-baseline gap-2.5">
            <span className="head text-[26px]">Tint</span>
            <span className="label hidden sm:block">{t('tagline')}</span>
          </div>
          <button
            onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
            className="tap rule px-2.5 py-1 text-[11px]"
            aria-label={lang === 'en' ? 'التبديل للعربية' : 'Switch to English'}
          >
            {lang === 'en' ? 'ع' : 'EN'}
          </button>
        </header>

        <section className="mt-6 grid grid-cols-2 gap-1 md:grid-cols-5" aria-label="palette">
          {colours.map((c, i) => {
            const light = luminance(c) > 0.45
            return (
              <button
                key={`${c}-${i}`}
                onClick={() => void copy(c)}
                className="tap flex h-[150px] flex-col justify-end p-3 text-start md:h-[220px]"
                style={{ background: c, color: light ? '#111111' : '#ffffff' }}
                aria-label={`${c} ${t('copy')}`}
              >
                <span className="mono text-[11px] uppercase opacity-80">
                  {copied === c ? t('copied') : c}
                </span>
              </button>
            )
          })}
        </section>

        <section className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="rule p-4">
            <p className="label">{t('base')}</p>
            <div className="mt-2 flex items-center gap-2">
              <input
                type="color"
                value={base}
                onChange={(e) => setBase(e.target.value)}
                className="h-9 w-12 cursor-pointer border-0 bg-transparent p-0"
                aria-label={t('base')}
              />
              <input
                value={base}
                onChange={(e) => {
                  const v = e.target.value
                  if (/^#[0-9a-fA-F]{0,6}$/.test(v)) setBase(v.length === 7 ? v : v)
                }}
                className="mono rule w-full px-2 py-1.5 text-[12px] uppercase outline-none"
              />
            </div>
            <p className="label mt-4">{t('harmony')}</p>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {(['analogous', 'complementary', 'triadic', 'monochrome'] as Harmony[]).map((h) => (
                <button
                  key={h}
                  onClick={() => setHarmony(h)}
                  aria-pressed={harmony === h}
                  className="tap rule px-2 py-1.5 text-[11px]"
                  style={{ background: harmony === h ? 'var(--ink)' : 'transparent', color: harmony === h ? '#fff' : 'var(--ink)' }}
                >
                  {t(h)}
                </button>
              ))}
            </div>
          </div>

          <div className="rule p-4">
            <p className="label">{t('contrast')}</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <label className="text-[11px]">
                {t('text')}
                <select
                  value={fg}
                  onChange={(e) => setFg(Number(e.target.value))}
                  className="mono rule mt-1 w-full bg-transparent px-1.5 py-1 text-[11px] outline-none"
                >
                  {colours.map((c, i) => (
                    <option key={`f${i}`} value={i}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-[11px]">
                {t('background')}
                <select
                  value={bg}
                  onChange={(e) => setBg(Number(e.target.value))}
                  className="mono rule mt-1 w-full bg-transparent px-1.5 py-1 text-[11px] outline-none"
                >
                  {colours.map((c, i) => (
                    <option key={`b${i}`} value={i}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div
              className="rule mt-3 flex items-center justify-between px-3 py-3"
              style={{ background: colours[bg], color: colours[fg] }}
            >
              <span className="text-[13px] font-medium">Aa</span>
              <span className="mono text-[12px]">{ratio.toFixed(2)}</span>
            </div>
            <p className="mono mt-2 text-[11px]" style={{ color: verdictColor }}>
              {verdict}
            </p>
          </div>

          <div className="rule p-4">
            <p className="label">{t('save')}</p>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('name')}
              className="rule mt-2 w-full px-2 py-1.5 text-[12px] outline-none"
            />
            <button
              onClick={() => void save()}
              className="tap mt-2 w-full px-3 py-2 text-[11.5px] font-semibold"
              style={{ background: base, color: luminance(base) > 0.45 ? '#111' : '#fff' }}
            >
              {t('save')}
            </button>
            <p className="mt-3 text-[10.5px]" style={{ color: 'var(--muted)' }}>
              {t('hint')}
            </p>
          </div>
        </section>

        <section className="mt-8">
          <p className="label">{t('saved')}</p>
          {saved.length === 0 ? (
            <p className="mt-2 text-[12px]" style={{ color: 'var(--muted)' }}>
              {t('empty')}
            </p>
          ) : (
            <ul className="mt-2 grid gap-2 md:grid-cols-2">
              {saved.map((p) => (
                <li key={p.id} className="rule flex items-center gap-3 p-2">
                  <span className="flex h-9 w-24 shrink-0 overflow-hidden">
                    {p.colours.map((c, i) => (
                      <span key={`${p.id}-${i}`} className="h-full flex-1" style={{ background: c }} />
                    ))}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[12px]">{p.name}</span>
                  <button
                    onClick={() => void copy(`${window.location.origin}/p/${p.share_code}`)}
                    className="tap mono shrink-0 border px-2 py-1 text-[10px]"
                    style={{ borderColor: 'var(--line)' }}
                  >
                    {copied?.includes(p.share_code) ? t('copied') : t('share')}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <footer className="mt-10 border-t pt-3 text-[10px]" style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}>
          Tint · saiff.cyou
        
        <div
          dir="ltr"
          className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[9.5px] uppercase tracking-[0.16em] text-[var(--muted)]"
        >
          <a href="https://saiff.cyou" target="_blank" rel="noopener noreferrer" className="hover:opacity-80">
            Developed by Saif Fikry
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="https://instagram.com/ostrevon"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Powered by Ostrevon"
            className="inline-flex items-center gap-1.5 hover:opacity-80"
          >
            <span>Powered by</span>
            <span
              aria-hidden="true"
              className="inline-block h-[11px] w-[70px]"
              style={{
                backgroundColor: 'currentColor',
                WebkitMaskImage: 'url(/ostrevon-wordmark.svg)',
                maskImage: 'url(/ostrevon-wordmark.svg)',
                WebkitMaskRepeat: 'no-repeat',
                maskRepeat: 'no-repeat',
                WebkitMaskPosition: 'center',
                maskPosition: 'center',
                WebkitMaskSize: 'contain',
                maskSize: 'contain'
              }}
            />
          </a>
        </div>
      </footer>
      </div>
    </div>
  )
}
