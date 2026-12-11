"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import type { AuthorData } from "@vns-core/core/types/author"
import AuthorAvatar from "@/components/insights/AuthorAvatar"

export interface AuthorPostItem {
  id: number
  slug: string
  title: string
  category: string | null
  date: string | null
  minutes: number
  image: string | null
}

const PAGE_SIZE = 10

const meta = (p: AuthorPostItem) => [p.category, p.date, `${p.minutes} min read`].filter(Boolean).join(" · ")

/** Author page — design "B Centered Editorial": centered profile, Articles / About tabs. */
export default function AuthorView({ author, posts }: { author: AuthorData; posts: AuthorPostItem[] }) {
  const [tab, setTab] = useState<"articles" | "about">("articles")
  const [page, setPage] = useState(1)

  const [latest, ...rest] = posts
  const pages = Math.max(1, Math.ceil(rest.length / PAGE_SIZE))
  const pageItems = rest.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const facts = [
    { label: "Based in", value: author.location },
    { label: "Experience", value: author.experienceYears ? `${author.experienceYears} years` : null },
    { label: "Focus", value: author.focus },
    { label: "Languages", value: author.languages },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value))
  const credentials = (author.credentials ?? []).filter((c) => c.label)
  const bioParas = (author.bio ?? "").split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean)

  const socials = [
    author.linkedinUrl && { label: "LinkedIn", href: author.linkedinUrl, icon: <span className="text-sm font-bold">in</span> },
    author.xUrl && { label: "X profile", href: author.xUrl, icon: <span className="text-sm font-bold">X</span> },
    author.email && {
      label: "Email",
      href: `mailto:${author.email}`,
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 7l9 6 9-6" />
        </svg>
      ),
    },
  ].filter((s): s is { label: string; href: string; icon: React.ReactElement } => Boolean(s))

  const tabs = [
    { id: "articles" as const, label: `Articles (${posts.length})` },
    { id: "about" as const, label: "About" },
  ]

  return (
    <div className="text-[#000A1D]">
      {/* ── Profile hero ── */}
      <section className="bg-[#F4F7FB] bg-[repeating-radial-gradient(circle_at_50%_0%,rgba(0,116,229,0)_0_40px,rgba(0,116,229,.07)_40px_41px)]">
        <div className="mx-auto flex max-w-[760px] flex-col items-center gap-[18px] px-5 pt-14 text-center md:px-8 md:pt-16">
          <nav aria-label="Breadcrumb" className="flex gap-2.5 text-[13px] text-[#5B6B85]">
            <Link href="/case-studies" className="text-[#5B6B85] hover:text-[#0074E5]">Insights</Link>
            <span aria-hidden="true">/</span>
            <span>Authors</span>
          </nav>
          <AuthorAvatar
            name={author.name}
            avatar={author.avatar}
            size={140}
            className="bg-[#000A1D]! shadow-[0_0_0_6px_#fff,0_0_0_8px_#0074E5]"
          />
          <h1 className="archivo-expanded mt-2 text-[36px] text-[#000A1D]! font-medium leading-[1.05] tracking-[-0.02em] md:text-5xl">
            {author.name}
          </h1>
          {author.role && <span className="text-base font-semibold text-[#0B4FB3]">{author.role} · Onelink Marketing</span>}
          {author.shortBio && <p className="m-0 text-[17px] leading-[1.7] text-[#2A3448]">{author.shortBio}</p>}
          {socials.length > 0 && (
            <div className="flex flex-wrap justify-center gap-2.5">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  {...(s.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[#DCE3EC] bg-white text-[#000A1D] transition-colors hover:border-[#0074E5] hover:text-[#0074E5]"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          )}
          <div role="tablist" aria-label="Author sections" className="mt-7 flex gap-8">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={tab === t.id}
                aria-controls={`panel-${t.id}`}
                onClick={() => setTab(t.id)}
                className={`cursor-pointer border-0 border-b-[3px] bg-transparent px-1 py-3 text-[15px] font-semibold ${
                  tab === t.id ? "border-[#0074E5] text-[#000A1D]" : "border-transparent text-[#5B6B85] hover:text-[#000A1D]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Articles ── */}
      {(
        <section id="panel-articles" role="tabpanel" hidden={tab !== "articles"} aria-labelledby="tab-articles" className="mx-auto max-w-[880px] px-5 pb-6 pt-14 md:px-8">
          {!latest && <p className="py-10 text-center text-[#5B6B85]">No articles published yet.</p>}
          {latest && page === 1 && (
            <Link
              href={`/${latest.slug}`}
              className="group flex flex-wrap items-center gap-7 overflow-hidden rounded-[22px] bg-[#000A1D] p-3 text-white"
            >
              <div className="relative h-[220px] min-w-0 flex-[1_1_300px] overflow-hidden rounded-[14px] bg-[radial-gradient(100%_100%_at_50%_110%,#1458C9,#0A1730_75%)] md:h-[260px]">
                {latest.image && (
                  <Image
                    src={latest.image}
                    alt={latest.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 420px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
              </div>
              <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-3 px-3 pb-4 md:py-3 md:pl-0 md:pr-4">
                <span className="text-xs font-semibold tracking-[.14em] text-[#5FB0FF]">LATEST</span>
                <span className="archivo-expanded text-xl font-medium leading-tight md:text-2xl">{latest.title}</span>
                <span className="text-[13px] text-[#A9B7CC]">{meta(latest)}</span>
              </div>
            </Link>
          )}

          {pageItems.length > 0 && (
            <ol className="mt-10 list-none p-0" start={(page - 1) * PAGE_SIZE + 1}>
              {pageItems.map((p, i) => (
                <li key={p.id}>
                  <Link
                    href={`/${p.slug}`}
                    className="group flex flex-wrap items-center gap-6 border-t border-[#E3E8F0] py-[22px] text-[#000A1D]"
                  >
                    <span className="w-7 text-sm font-bold text-[#0074E5]">
                      {String((page - 1) * PAGE_SIZE + i + 1).padStart(2, "0")}
                    </span>
                    <span className="flex min-w-0 flex-[1_1_360px] flex-col gap-1.5">
                      <span className="archivo-expanded text-lg font-medium leading-snug transition-colors group-hover:text-[#0074E5] md:text-[19px]">
                        {p.title}
                      </span>
                      <span className="text-[13px] text-[#5B6B85]">{meta(p)}</span>
                    </span>
                    <span aria-hidden="true" className="text-xl transition-transform group-hover:translate-x-1">→</span>
                  </Link>
                </li>
              ))}
            </ol>
          )}

          {pages > 1 && (
            <nav aria-label="Articles pages" className="mt-8 flex justify-center gap-2">
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPage(n)}
                  aria-current={n === page ? "page" : undefined}
                  aria-label={`Page ${n}`}
                  className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-sm ${
                    n === page ? "bg-[#000A1D] font-semibold text-white" : "border border-[#DCE3EC] bg-white text-[#000A1D] hover:border-[#0074E5]"
                  }`}
                >
                  {n}
                </button>
              ))}
            </nav>
          )}
        </section>
      )}

      {/* ── About ── */}
      {(
        <section id="panel-about" role="tabpanel" hidden={tab !== "about"} aria-labelledby="tab-about" className="mx-auto flex max-w-[880px] flex-col gap-8 px-5 pb-6 pt-14 md:px-8">
          {(bioParas.length > 0 ? bioParas : author.shortBio ? [author.shortBio] : []).map((para, i) => (
            <p key={i} className="m-0 whitespace-pre-line text-[17px] leading-[1.8] text-[#2A3448] md:text-lg">{para}</p>
          ))}
          {facts.length > 0 && (
            <dl className="m-0 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-[#E3E8F0] bg-[#E3E8F0] sm:grid-cols-2">
              {facts.map((f) => (
                <div key={f.label} className="bg-white px-[22px] py-[18px]">
                  <dt className="text-xs font-semibold text-[#5B6B85]">{f.label}</dt>
                  <dd className="m-0 mt-1 text-[15px]">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {credentials.length > 0 && (
            <div className="flex flex-col gap-2.5">
              <span className="text-[11px] font-semibold tracking-[.14em] text-[#5B6B85]">CREDENTIALS</span>
              <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                {credentials.map((c) => (
                  <li key={c.id} className="rounded-[10px] bg-[#F4F7FB] px-3.5 py-2.5 text-[13px]">{c.label}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      <div className="pb-16" />
    </div>
  )
}
