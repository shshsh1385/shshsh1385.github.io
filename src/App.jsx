import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { useApp } from './context/AppContext.jsx'
import { CONTACT } from './config/contact.js'
import { openResume, openPrintView, track, sendMessage } from './config/notify.js'
import { DATA } from './config/data.js'

/* ─────────────────────────────────────────────
   Design tokens (single source of truth)
   Chrome: ink ramp, quiet. Accent: terminal green.
   Radius: buttons/rows 8, cards 12–14, frame 14.
   Motion: fade+rise 12px, 300–500ms, ease-out — no loops.
   ───────────────────────────────────────────── */

const EASE = [0.22, 1, 0.36, 1]

const rise = {
  hidden: { opacity: 0, y: 12 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, delay: i * 0.05, ease: EASE },
  }),
}

// ── shared primitives ────────────────────────────────────────

function Section({ id, title, children }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  return (
    <section id={id} className="scroll-mt-24 py-16 md:py-24" ref={ref}>
      <div className="mx-auto max-w-5xl px-6">
        <motion.div
          variants={rise}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
        >
          <h2 className="text-2xl font-semibold md:text-3xl">{title}</h2>
          <div className="mt-3 h-px w-10 bg-[var(--accent)] opacity-60" />
        </motion.div>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  )
}

function Card({ children, className = '', i = 0, as = 'div', ...rest }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const Comp = as
  return (
    <motion.div
      ref={ref}
      variants={rise}
      custom={i}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      className={`rounded-xl border p-5 md:p-6 transition-colors
        border-[rgba(17,24,39,0.08)] bg-white
        dark:border-[rgba(238,240,245,0.08)] dark:bg-[#11141c] ${className}`}
      {...rest}
    >
      {children}
    </motion.div>
  )
}

function Chip({ children }) {
  return (
    <span className="rounded-md border border-[rgba(17,24,39,0.1)] px-2.5 py-1 text-[13px] text-[#4b5565]
      dark:border-[rgba(238,240,245,0.1)] dark:text-[#a3a9b8]">
      {children}
    </span>
  )
}

// ↗ link marker — one quiet glyph, mirrored feel handled by direction-agnostic arrow
function LinkMark() {
  return <span aria-hidden className="font-mono-tabular text-[13px] text-[#7a8296] dark:text-[#7a8296]">↗</span>
}

// ── Navbar ───────────────────────────────────────────────────

function Navbar() {
  const { t, lang, setLang, theme, setTheme } = useApp()
  const [open, setOpen] = useState(false)

  const links = [
    ['#about', t.nav.about],
    ['#skills', t.nav.skills],
    ['#experience', t.nav.experience],
    ['#projects', t.nav.projects],
    ['#education', t.nav.education],
    ['#contact', t.nav.contact],
  ]

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b
      border-[rgba(17,24,39,0.08)] bg-[#f5f7fa]/90 backdrop-blur
      dark:border-[rgba(238,240,245,0.08)] dark:bg-[#0b0d14]/90">
      <nav className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
        <a href="#top" className="text-[15px] font-semibold">
          PS<span className="text-[var(--accent)]">.</span>
        </a>

        <ul className="hidden items-center gap-7 text-[14px] text-[#4b5565] md:flex dark:text-[#a3a9b8]">
          {links.map(([href, label]) => (
            <li key={href}>
              <a className="transition-colors hover:text-[#111827] dark:hover:text-[#eef0f5]" href={href}>
                {label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setLang(lang === 'fa' ? 'en' : 'fa')}
            className="h-8 rounded-lg border border-[rgba(17,24,39,0.1)] px-3 text-[13px] font-medium
              transition-colors hover:border-[rgba(17,24,39,0.25)]
              dark:border-[rgba(238,240,245,0.12)] dark:hover:border-[rgba(238,240,245,0.3)]"
            aria-label="Switch language"
          >
            <span className="font-mono-tabular">{lang === 'fa' ? 'EN' : 'FA'}</span>
          </button>
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="flex h-8 w-8 items-center justify-center rounded-lg border
              border-[rgba(17,24,39,0.1)] transition-colors hover:border-[rgba(17,24,39,0.25)]
              dark:border-[rgba(238,240,245,0.12)] dark:hover:border-[rgba(238,240,245,0.3)]"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button
            onClick={() => setOpen(!open)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border
              border-[rgba(17,24,39,0.1)] md:hidden
              dark:border-[rgba(238,240,245,0.12)]"
            aria-label="Menu"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              {open ? <path d="M18 6L6 18M6 6l12 12" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </nav>

      {open && (
        <motion.ul
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: EASE }}
          className="border-t border-[rgba(17,24,39,0.08)] bg-[#f5f7fa] px-6 py-3 text-[14px]
            md:hidden dark:border-[rgba(238,240,245,0.08)] dark:bg-[#0b0d14]"
        >
          {links.map(([href, label]) => (
            <li key={href} className="py-2.5">
              <a href={href} onClick={() => setOpen(false)}>{label}</a>
            </li>
          ))}
        </motion.ul>
      )}
    </header>
  )
}

// ── Hero: asymmetric split — text right (RTL start), terminal frame left ──

function Hero() {
  const { t, lang, isRTL } = useApp()
  const { t: tAll } = useApp()

  // signature: quiet terminal-style status line, real facts only
  const statusItems = isRTL
    ? ['آماده همکاری', 'فول‌استک', 'زنجان']
    : ['available', 'full-stack', 'zanjan']

  return (
    <section id="top" className="flex min-h-screen items-center">
      <div className="mx-auto grid w-full max-w-5xl items-center gap-12 px-6 py-24 md:grid-cols-[1.1fr_0.9fr]">
        {/* text block — start side */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          <h1 className="text-4xl font-semibold md:text-6xl">{t.hero.name}</h1>

          <p className="mt-4 text-lg text-[#4b5565] md:text-xl dark:text-[#a3a9b8]">
            <Typewriter words={t.hero.roles} />
          </p>

          {/* signature: status line */}
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono-tabular text-[13px] text-[#7a8296]">
            <span className="flex items-center gap-2">
              <span className="status-dot" />
              <span>{statusItems[0]}</span>
            </span>
            <span aria-hidden>·</span>
            <span>{statusItems[1]}</span>
            <span aria-hidden>·</span>
            <span>{statusItems[2]}</span>
          </div>

          <p className="mt-6 max-w-md leading-8 text-[#4b5565] dark:text-[#a3a9b8]">
            {t.hero.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#about"
              className="inline-flex h-11 items-center rounded-lg bg-[var(--accent)] px-5 text-[15px] font-medium text-white
                transition-opacity hover:opacity-90
                dark:bg-[#eef0f5] dark:text-[#0b0d14] dark:hover:bg-white"
            >
              {t.hero.cta}
            </a>
            <button
              onClick={() => { track('resume_print_view'); openResume() }}
              className="inline-flex h-11 items-center rounded-lg border border-[rgba(17,24,39,0.15)] bg-white px-5
                text-[15px] font-medium transition-colors hover:border-[rgba(17,24,39,0.3)]
                dark:border-[rgba(238,240,245,0.15)] dark:bg-transparent dark:hover:border-[rgba(238,240,245,0.35)]"
            >
              {t.hero.download}
            </button>
          </div>
        </motion.div>

        {/* terminal frame — end side (the moment) */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: EASE }}
          className="term-frame"
        >
          {/* title bar */}
          <div className="flex items-center gap-2 border-b border-[rgba(238,240,245,0.08)] px-4 py-3">
            <span className="h-3 w-3 rounded-full bg-[#ff5f57]/80" />
            <span className="h-3 w-3 rounded-full bg-[#febc2e]/80" />
            <span className="h-3 w-3 rounded-full bg-[#28c840]/80" />
            <span className="ms-3 font-mono-tabular text-[12px] text-[#7a8296]" dir="ltr">~ whoami</span>
          </div>
          {/* body */}
          <div className="p-5 md:p-6">
            <img
              src="./me.jpg"
              alt={t.hero.name}
              className="h-44 w-44 rounded-lg object-cover object-top md:h-52 md:w-52"
            />
            <div className="mt-5 space-y-1.5 font-mono-tabular text-[13px] leading-7 text-[#a3a9b8]" dir="ltr">
              <p>
                <span className="text-[#4ade80]">$</span> cat about.txt
              </p>
              <p className="text-[#eef0f5]" dir={isRTL ? 'rtl' : 'ltr'}>
                {isRTL ? 'برنامه‌نویس فول‌استک — پارک علم و فناوری زنجان' : 'Full-stack dev — Zanjan S&T Park'}
              </p>
              <p>
                <span className="text-[#4ade80]">$</span> ls skills
              </p>
              <p className="text-[#eef0f5]">python · django · react · node · mysql · mongo</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

function Typewriter({ words }) {
  const [wordIndex, setWordIndex] = useState(0)
  const [text, setText] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const word = words[wordIndex % words.length]
    const speed = deleting ? 35 : 85
    const timer = setTimeout(() => {
      if (!deleting) {
        const next = word.slice(0, text.length + 1)
        setText(next)
        if (next === word) setTimeout(() => setDeleting(true), 1800)
      } else {
        const next = word.slice(0, text.length - 1)
        setText(next)
        if (next === '') {
          setDeleting(false)
          setWordIndex((i) => (i + 1) % words.length)
        }
      }
    }, speed)
    return () => clearTimeout(timer)
  }, [text, deleting, wordIndex, words])

  return (
    <span className="text-[#111827] dark:text-[#eef0f5]">
      {text}
      <span className="ms-0.5 inline-block h-4 w-0.5 translate-y-0.5 bg-[var(--accent)]" />
    </span>
  )
}

// ── About ────────────────────────────────────────────────────

function About() {
  const { t } = useApp()
  return (
    <Section id="about" title={t.about.title}>
      <Card>
        <p className="max-w-3xl leading-9 text-[#4b5565] dark:text-[#a3a9b8]">{t.about.body}</p>
      </Card>
    </Section>
  )
}

// ── Skills ───────────────────────────────────────────────────

function SkillRow({ skill, i }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  return (
    <div ref={ref} variants={rise} initial="hidden" animate={inView ? 'visible' : 'hidden'}>
      <div className="mb-2 flex items-baseline justify-between">
        <span className="text-[15px] font-medium">{skill.name}</span>
        <motion.span
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.5 + i * 0.05 }}
          className="font-mono-tabular text-[13px] text-[#7a8296]"
        >
          <bdi>{skill.level}%</bdi>
        </motion.span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[rgba(17,24,39,0.06)] dark:bg-[rgba(238,240,245,0.08)]">
        <motion.div
          className="h-full rounded-full bg-[var(--accent)] opacity-80"
          initial={{ width: 0 }}
          animate={inView ? { width: `${skill.level}%` } : {}}
          transition={{ duration: 0.7, delay: i * 0.05, ease: EASE }}
        />
      </div>
    </div>
  )
}

function Skills() {
  const { t } = useApp()
  return (
    <Section id="skills" title={t.skills.title}>
      <div className="grid gap-x-12 gap-y-6 md:grid-cols-2">
        {t.skills.main.map((s, i) => (
          <SkillRow key={s.name} skill={s} i={i} />
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-2">
        {t.skills.tags.map((tag) => (
          <Chip key={tag}>{tag}</Chip>
        ))}
      </div>
    </Section>
  )
}

// ── Experience ───────────────────────────────────────────────

function Experience() {
  const { t } = useApp()
  return (
    <Section id="experience" title={t.experience.title}>
      <div className="space-y-6">
        {t.experience.items.map((item, i) => (
          <Card key={i} i={i}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h3 className="text-lg font-medium">{item.role}</h3>
              <span className="font-mono-tabular text-[13px] text-[#7a8296]">{item.period}</span>
            </div>
            <p className="mt-1 text-[15px] text-[var(--accent)] dark:text-[#4ade80]">{item.org}</p>
            <ul className="mt-4 space-y-2 text-[15px] leading-7 text-[#4b5565] dark:text-[#a3a9b8]">
              {item.bullets.map((b, j) => (
                <li key={j} className="flex gap-3">
                  <span aria-hidden className="mt-[0.7em] h-1 w-1 shrink-0 rounded-full bg-[#7a8296]" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </Section>
  )
}

// ── Projects ─────────────────────────────────────────────────

function Projects() {
  const { t } = useApp()
  return (
    <Section id="projects" title={t.projects.title}>
      <div className="grid gap-4 sm:grid-cols-2">
        {t.projects.items.map((p, i) => {
          const inner = (
            <>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-[17px] font-medium">{p.name}</h3>
                {p.url && <LinkMark />}
              </div>
              <p className="mt-2 leading-7 text-[#4b5565] dark:text-[#a3a9b8]">{p.desc}</p>
              {p.url && (
                <p className="mt-3 font-mono-tabular text-[12px] text-[#7a8296]" dir="ltr">
                  {p.url.replace(/^https?:\/\//, '')}
                </p>
              )}
            </>
          )
          const cls = 'h-full transition-colors'
          return p.url ? (
            <a
              key={p.name}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
              onClick={() => track('project_click', { project: p.name })}
            >
              <Card i={i} className={cls}>
                {inner}
              </Card>
            </a>
          ) : (
            <Card key={p.name} i={i} className={cls}>
              {inner}
            </Card>
          )
        })}
      </div>
    </Section>
  )
}

// ── Education ────────────────────────────────────────────────

function Education() {
  const { t } = useApp()
  return (
    <Section id="education" title={t.education.title}>
      <div className="grid gap-4 md:grid-cols-2">
        {t.education.items.map((e, i) => (
          <Card key={i} i={i}>
            <h3 className="text-[16px] font-medium">{e.degree}</h3>
            {e.org && <p className="mt-1 text-[14px] text-[#7a8296]">{e.org}</p>}
            <p className="mt-2 font-mono-tabular text-[13px] text-[#7a8296]">{e.period}</p>
            {e.note && <p className="mt-3 text-[14px] text-[#4b5565] dark:text-[#a3a9b8]">{e.note}</p>}
          </Card>
        ))}
      </div>

      <Card className="mt-4">
        <h3 className="text-[16px] font-medium">{t.honors.title}</h3>
        <ul className="mt-4 space-y-2.5 text-[15px] leading-7 text-[#4b5565] dark:text-[#a3a9b8]">
          {t.honors.items.map((h, i) => (
            <li key={i} className="flex gap-3">
              <span aria-hidden className="mt-[0.75em] h-1 w-1 shrink-0 rounded-full bg-[#7a8296]" />
              <span>{h}</span>
            </li>
          ))}
        </ul>
      </Card>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {t.languages.items.map((l, i) => (
          <Card key={l.name} i={i}>
            <p className="text-[15px] font-medium">{l.name}</p>
            <p className="mt-1 text-[13px] text-[#7a8296]">{l.level}</p>
          </Card>
        ))}
      </div>
    </Section>
  )
}

// ── Corporate resume ─────────────────────────────────────────

function OrgResume() {
  const { t } = useApp()
  return (
    <Section id="org-resume" title={t.orgResume.title}>
      <Card className="text-center">
        <p className="text-[#4b5565] dark:text-[#a3a9b8]">{t.orgResume.body}</p>
        {DATA.site.orgResumeUrl ? (
          <a
            href={DATA.site.orgResumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex h-11 items-center rounded-lg bg-[var(--accent)] px-5 text-[15px] font-medium text-white
              transition-opacity hover:opacity-90 dark:bg-[#eef0f5] dark:text-[#0b0d14] dark:hover:bg-white"
          >
            {t.orgResume.title} <span className="ms-2 font-mono-tabular text-[13px]">↗</span>
          </a>
        ) : (
          <span className="mt-5 inline-flex h-11 items-center rounded-lg border border-dashed
            border-[rgba(17,24,39,0.2)] px-5 text-[15px] text-[#7a8296]
            dark:border-[rgba(238,240,245,0.2)]">
            {t.orgResume.title}
          </span>
        )}
      </Card>
    </Section>
  )
}

// ── Message form ─────────────────────────────────────────────

function MessageForm() {
  const { t, lang } = useApp()
  const [name, setName] = useState('')
  const [msg, setMsg] = useState('')
  const [state, setState] = useState('idle')

  const fa = lang === 'fa'
  const submit = async (e) => {
    e.preventDefault()
    if (!name.trim() || !msg.trim() || state === 'sending') return
    setState('sending')
    track('contact_form')
    const ok = await sendMessage(name.trim(), msg.trim())
    setState(ok ? 'sent' : 'error')
    if (ok) { setName(''); setMsg('') }
  }

  const labels = fa
    ? { name: 'نام شما', msg: 'پیام شما', send: 'ارسال پیام', sending: 'در حال ارسال…', sent: 'پیام ارسال شد', error: 'خطا — از تلگرام استفاده کنید', title: 'یا مستقیم پیام بدهید' }
    : { name: 'Your name', msg: 'Your message', send: 'Send message', sending: 'Sending…', sent: 'Message sent', error: 'Error — use Telegram instead', title: 'Or send a direct message' }

  if (state === 'sent') {
    return (
      <p className="mt-6 flex items-center gap-2 text-[15px] text-[var(--accent)]">
        <span className="status-dot" /> {labels.sent}
      </p>
    )
  }

  return (
    <form onSubmit={submit} className="mx-auto mt-8 max-w-md text-start">
      <p className="mb-3 text-[13px] text-[#7a8296]">{labels.title}</p>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={labels.name}
        required
        className="mb-3 w-full rounded-lg border border-[rgba(17,24,39,0.12)] bg-white px-4 py-2.5 text-[14px]
          outline-none transition-colors focus:border-[var(--accent)]
          dark:border-[rgba(238,240,245,0.12)] dark:bg-[#1a1e28]"
      />
      <textarea
        value={msg}
        onChange={(e) => setMsg(e.target.value)}
        placeholder={labels.msg}
        required
        rows={4}
        className="mb-3 w-full rounded-lg border border-[rgba(17,24,39,0.12)] bg-white px-4 py-2.5 text-[14px]
          outline-none transition-colors focus:border-[var(--accent)]
          dark:border-[rgba(238,240,245,0.12)] dark:bg-[#1a1e28]"
      />
      <button
        type="submit"
        disabled={state === 'sending'}
        className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[var(--accent)] px-5
          text-[15px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60
          dark:bg-[#eef0f5] dark:text-[#0b0d14] dark:hover:bg-white"
      >
        {state === 'sending' ? labels.sending : labels.send}
      </button>
      {state === 'error' && <p className="mt-2 text-[13px] text-[#dc2626]">{labels.error}</p>}
    </form>
  )
}

// ── Contact ──────────────────────────────────────────────────

function Contact() {
  const { t, lang } = useApp()
  const channels = [
    CONTACT.email && { label: 'Email', href: `mailto:${CONTACT.email}`, ev: 'contact_email', value: CONTACT.email },
    CONTACT.github && { label: 'GitHub', href: `https://github.com/${CONTACT.github}`, ev: 'contact_github', value: `github.com/${CONTACT.github}` },
    CONTACT.linkedin && { label: 'LinkedIn', href: CONTACT.linkedin, ev: 'contact_linkedin', value: 'LinkedIn' },
    CONTACT.telegram && { label: 'Telegram', href: CONTACT.telegram, ev: 'contact_telegram', value: '@IcyParsa' },
    CONTACT.phone && { label: 'Phone', href: `tel:${CONTACT.phone.replace(/\s/g, '')}`, ev: 'contact_phone', value: CONTACT.phone },
  ].filter(Boolean)

  return (
    <Section id="contact" title={t.contact.title}>
      <Card>
        <p className="text-[#4b5565] dark:text-[#a3a9b8]">{t.contact.body}</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {channels.map((c) => (
            <a
              key={c.label}
              href={c.href}
              target={c.href.startsWith('http') ? '_blank' : undefined}
              rel="noopener noreferrer"
              onClick={() => track(c.ev)}
              className="group flex items-center justify-between rounded-lg border
                border-[rgba(17,24,39,0.08)] px-4 py-3 transition-colors hover:border-[rgba(17,24,39,0.25)]
                dark:border-[rgba(238,240,245,0.08)] dark:hover:border-[rgba(238,240,245,0.25)]"
            >
              <span className="flex items-center gap-3">
                <span className="text-[14px] font-medium">{c.label}</span>
                <span className="font-mono-tabular text-[12px] text-[#7a8296]" dir="ltr">{c.value}</span>
              </span>
              <span className="font-mono-tabular text-[13px] text-[#7a8296] transition-colors group-hover:text-[#4b5565] dark:group-hover:text-[#eef0f5]">↗</span>
            </a>
          ))}
        </div>
        <div className="mt-5">
          <Chip>{CONTACT.location[lang]}</Chip>
        </div>
        <MessageForm />
      </Card>
    </Section>
  )
}

function Footer() {
  const { t } = useApp()
  return (
    <footer className="border-t border-[rgba(17,24,39,0.08)] py-8 text-center text-[13px] text-[#7a8296]
      dark:border-[rgba(238,240,245,0.08)]">
      {t.footer}
    </footer>
  )
}

// ── App ──────────────────────────────────────────────────────

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Skills />
        <Experience />
        <Projects />
        <Education />
        <OrgResume />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
