"use client"

import { useEffect, useState } from "react"
import type { TocItem } from "@/lib/article"

const NAV_OFFSET = 120 // fixed navbar + breathing room

/**
 * Left rail of the post: table of contents (active heading follows the scroll),
 * reading-progress bar, share buttons and the Google "preferred source" link.
 */
export default function ArticleAside({
  toc,
  url,
  title,
  siteHost,
}: {
  toc: TocItem[]
  url: string
  title: string
  siteHost: string
}) {
  const [active, setActive] = useState(0)
  const [progress, setProgress] = useState(0)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      const article = document.getElementById("post-article")
      if (article) {
        const r = article.getBoundingClientRect()
        const total = r.height - window.innerHeight
        setProgress(total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1)
      }
      // Active = last heading whose top has passed the navbar line.
      let idx = 0
      toc.forEach((t, i) => {
        const el = document.getElementById(t.id)
        if (el && el.getBoundingClientRect().top <= NAV_OFFSET + 8) idx = i
      })
      setActive(idx)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [toc])

  const jump = (e: React.MouseEvent, id: string) => {
    const el = document.getElementById(id)
    if (!el) return
    e.preventDefault()
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET + 16, behavior: reduce ? "auto" : "smooth" })
    // Move keyboard / screen-reader focus to the section too.
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1")
    el.focus({ preventScroll: true })
    history.replaceState(null, "", `#${id}`)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard blocked — nothing to do */
    }
  }

  const u = encodeURIComponent(url)
  const share = [
    { label: "Share on LinkedIn", text: "in", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { label: "Share on Facebook", text: "f", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { label: "Share on X", text: "X", href: `https://twitter.com/intent/tweet?url=${u}&text=${encodeURIComponent(title)}` },
  ]
  const circle =
    "flex h-11 w-11 items-center justify-center rounded-full bg-[#F4F7FB] text-[13px] font-bold text-[#000A1D] transition-colors hover:bg-[#E8F1FD]"

  return (
    <div className="flex flex-col gap-7 pt-1 lg:sticky lg:top-28">
      {toc.length > 0 && (
        <nav aria-label="Table of contents" className="flex flex-col gap-3.5">
          <span className="text-[11px] font-semibold tracking-[.16em] text-[#5B6B85]">CONTENTS</span>
          {toc.map((t, i) => (
            <a
              key={t.id}
              href={`#${t.id}`}
              onClick={(e) => jump(e, t.id)}
              aria-current={i === active ? "true" : undefined}
              className="flex items-start gap-3 text-[#000A1D]"
            >
              <span
                aria-hidden="true"
                className={`mt-[7px] h-[7px] w-[7px] flex-none ${i === active ? "bg-[#0074E5]" : "bg-transparent"}`}
              />
              <span className={`mt-0.5 w-[18px] flex-none text-xs ${i === active ? "text-[#000A1D]" : "text-[#8A97AC]"}`}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span
                className={`text-[15px] leading-snug ${i === active ? "font-semibold text-[#000A1D]" : "text-[#6B7891]"}`}
                dangerouslySetInnerHTML={{ __html: t.label }}
              />
            </a>
          ))}
        </nav>
      )}

      <div
        className="h-1 overflow-hidden rounded bg-[#E8F1FD]"
        role="progressbar"
        aria-label="Reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
      >
        <div className="h-full bg-[#0074E5]" style={{ width: `${progress * 100}%` }} />
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={copy} aria-label={copied ? "Link copied" : "Copy link"} className={circle}>
          {copied ? (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
          ) : (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1" />
              <path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" />
            </svg>
          )}
        </button>
        {share.map((s) => (
          <a key={s.text} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className={circle}>
            {s.text}
          </a>
        ))}
      </div>

      <a
        href={`https://www.google.com/preferences/source?q=${encodeURIComponent(siteHost)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2.5 rounded-[10px] bg-[#000A1D] px-3.5 py-2.5 text-xs leading-tight text-white"
      >
        <span aria-hidden="true" className="text-lg font-extrabold text-[#5FB0FF]">G</span>
        Add as a preferred source on Google
      </a>
    </div>
  )
}
