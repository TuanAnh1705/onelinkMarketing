// Server-side helpers for the Expert Insights post + author pages.

export interface TocItem {
  id: string
  /** Inner text of the <h2> (tags stripped; HTML entities left for the browser). */
  label: string
}

const stripTags = (html: string) => html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim()

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/&[a-z#0-9]+;/g, " ")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "section"
  )
}

/**
 * Gives every non-empty <h2> a stable id (keeps an existing one) and returns the table
 * of contents. Empty headings (CKEditor's `<h2>&nbsp;</h2>`) get `data-toc-skip` so the
 * CSS numbering stays in step with the TOC.
 */
export function prepareArticle(html: string): { toc: TocItem[]; html: string } {
  const toc: TocItem[] = []
  const used = new Set<string>()

  const out = html.replace(/<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/gi, (m: string, attrs: string | undefined, inner: string) => {
    attrs ??= ""
    const label = stripTags(inner.replace(/&nbsp;|&#160;/gi, " "))
    if (!label) return `<h2${attrs} data-toc-skip>${inner}</h2>`
    const existing = /\sid=["']([^"']+)["']/i.exec(attrs)?.[1]
    let id = existing ?? slugify(label)
    if (!existing) {
      const base = id
      for (let n = 2; used.has(id); n++) id = `${base}-${n}`
    }
    used.add(id)
    toc.push({ id, label })
    return existing ? m : `<h2${attrs} id="${id}">${inner}</h2>`
  })
  return { toc, html: out }
}

export type ArticleBlock = { type: "html"; html: string } | { type: "cta"; slug: string }

// Marker the CKEditor "CTA Box" button writes (strapi-olma, same as OLCO / CNS).
// CKEditor may leave `&nbsp;` or whitespace inside the empty div.
const CTA_DIV_RE = /<div\b[^>]*\bdata-cta\s*=\s*"([^"]+)"[^>]*>(?:\s|&nbsp;)*<\/div>/gi

/** Splits the body into HTML chunks + CTA boxes, in the order the editor placed them. */
export function splitArticleBlocks(html: string): { blocks: ArticleBlock[]; ctaSlugs: string[] } {
  const blocks: ArticleBlock[] = []
  const slugs = new Set<string>()
  let last = 0
  for (const m of html.matchAll(CTA_DIV_RE)) {
    const before = html.slice(last, m.index)
    if (before.trim()) blocks.push({ type: "html", html: before })
    const slug = m[1].trim()
    blocks.push({ type: "cta", slug })
    slugs.add(slug)
    last = (m.index ?? 0) + m[0].length
  }
  const tail = html.slice(last)
  if (tail.trim()) blocks.push({ type: "html", html: tail })
  return { blocks, ctaSlugs: [...slugs] }
}

/** Reading time at ~220 words per minute (min 1). */
export function readingMinutes(html: string | null | undefined): number {
  const words = stripTags(html ?? "").split(" ").filter(Boolean).length
  return Math.max(1, Math.round(words / 220))
}

/** "04 Dec 2026" — the format used across the insights pages. */
export function formatPostDate(iso: string | null | undefined): string | null {
  if (!iso) return null
  const d = new Date(iso)
  return Number.isNaN(d.getTime())
    ? null
    : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" })
}

/** "Jane Doe" → "JD" for the avatar fallback. */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("")
}

/** "In short" box: one takeaway per non-empty line, list markers stripped. */
export function summaryLines(summary: string | null | undefined): string[] {
  return (summary ?? "")
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").trim())
    .filter(Boolean)
}

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://onelinkmarketing.com").replace(/\/+$/, "")
