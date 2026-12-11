import Image from "next/image"
import Link from "next/link"
import { getMediaUrl } from "@vns-core/core/api/media-url"
import type { PostData } from "@vns-core/core/types/post"
import AuthorAvatar from "@/components/insights/AuthorAvatar"
import type { ArticleCtaData } from "@vns-core/core/types/article-cta"
import ArticleCta from "@/components/insights/CtaBox"
import { SITE_URL, formatPostDate, readingMinutes, summaryLines, type ArticleBlock, type TocItem } from "@/lib/article"
import ArticleBody from "./article-body"
import ArticleAside from "./article-aside"
import SummaryBox from "./summary-box"

const Dot = () => <span aria-hidden="true" className="h-[7px] w-[7px] bg-[#0074E5]" />

/** Expert Insights post — design "Option C": dark hero, TOC rail, CTA boxes, author block. */
export default function PostDetail({
  data,
  contentHtml,
  toc,
  blocks,
  ctas,
}: {
  data: PostData
  /** Raw body (reading time). */
  contentHtml: string
  toc: TocItem[]
  /** Body split around the editor-placed CTA markers. */
  blocks: ArticleBlock[]
  ctas: Record<string, ArticleCtaData>
}) {
  const lastHtml = blocks.findLastIndex((b) => b.type === "html")
  const banner = data.featureImage?.url ? getMediaUrl(data.featureImage.url) : null
  const date = formatPostDate(data.publishedAt || data.createdAt)
  const category = data.categories?.[0]?.name
  const author = data.authorProfile ?? null
  const byline = author?.name || data.author?.trim() || "OneLink Marketing"
  const url = `${SITE_URL}/${data.slug}`

  const pill = (
    <>
      <AuthorAvatar name={byline} avatar={author?.avatar} size={40} className="text-[13px]" />
      <span className="flex flex-col gap-0.5 text-left">
        <span className="text-sm font-semibold">{byline}</span>
        {author?.role && <span className="text-xs text-[#A9B7CC]">{author.role}, Onelink Marketing</span>}
      </span>
    </>
  )
  const pillClass =
    "flex items-center gap-3 rounded-full border border-white/20 bg-white/[.08] py-2 pl-2 pr-5 text-white"

  return (
    <>
      {/* ── Hero ── */}
      <section className="bg-[radial-gradient(70%_80%_at_50%_100%,#1458C9_0%,#072A6B_40%,#000A1D_78%)] pb-[120px] text-white md:pb-[140px]">
        <div className="mx-auto flex max-w-[980px] flex-col items-center gap-7 px-5 pt-16 text-center md:px-8 md:pt-20">
          <div className="flex flex-wrap items-center justify-center gap-[18px] text-[13px] text-[#C3CFE0]">
            {category && <span className="flex items-center gap-2"><Dot />{category}</span>}
            {date && <span className="flex items-center gap-2"><Dot />{date}</span>}
            <span className="flex items-center gap-2"><Dot />{readingMinutes(contentHtml)} min read</span>
          </div>
          <h1 className="archivo-expanded m-0 text-[34px] font-normal leading-[1.08] tracking-[-0.025em] sm:text-[44px] md:text-[58px]">
            {data.title}
          </h1>
          {data.excerpt && (
            <p className="m-0 max-w-[640px] text-base leading-relaxed text-[#C3CFE0] md:text-lg">{data.excerpt}</p>
          )}
          {author ? (
            <Link href={`/author/${author.slug}`} className={`${pillClass} transition-colors hover:bg-white/15`}>
              {pill}
            </Link>
          ) : (
            <div className={pillClass}>{pill}</div>
          )}
        </div>
      </section>

      {/* ── Featured image (overlaps the hero) ── */}
      <div className="mx-auto -mt-[90px] max-w-[1120px] px-5 md:-mt-[100px] md:px-8">
        <div className="relative aspect-[16/9] overflow-hidden rounded-[20px] border border-[#1F3358] bg-[#0A1730] shadow-[0_40px_80px_rgba(0,10,29,.35)] md:aspect-[2/1]">
          {banner && (
            <Image
              src={banner}
              alt={data.featureImage?.alternativeText || data.title}
              fill
              priority
              sizes="(max-width: 1120px) 100vw, 1056px"
              className="object-cover"
            />
          )}
        </div>
      </div>

      {/* ── TOC rail + article ── */}
      <section className="mx-auto flex max-w-[1120px] flex-col gap-12 px-5 pb-20 pt-14 md:px-8 md:pb-24 md:pt-[72px] lg:flex-row lg:items-start lg:gap-16">
        <aside className="w-full lg:w-[260px] lg:flex-none lg:self-stretch">
          <ArticleAside toc={toc} url={url} title={data.title} siteHost={new URL(SITE_URL).host} />
        </aside>
        <article id="post-article" className="post-article min-w-0 max-w-[720px] flex-1">
          <SummaryBox lines={summaryLines(data.summary)} />
          {blocks.map((b, i) =>
            b.type === "html" ? (
              <ArticleBody key={i} html={b.html} tags={i === lastHtml ? data.tags : undefined} />
            ) : ctas[b.slug] ? (
              // Box deleted / incomplete in the CMS → that spot simply disappears.
              <ArticleCta key={i} cta={ctas[b.slug]} />
            ) : null,
          )}
        </article>
      </section>

      {/* ── About the author ── */}
      {author && (
        <section id="author" className="bg-[#000A1D] text-white">
          <div className="mx-auto flex max-w-[1120px] flex-wrap items-center gap-12 px-5 py-16 md:px-8 md:py-[72px]">
            <div className="relative flex h-[260px] w-[220px] flex-none items-center justify-center overflow-hidden rounded-[20px] bg-[radial-gradient(100%_100%_at_50%_100%,#1458C9,#0A1730)]">
              {author.avatar?.url ? (
                <Image
                  src={getMediaUrl(author.avatar.url)}
                  alt=""
                  fill
                  sizes="220px"
                  className="object-cover"
                />
              ) : (
                <AuthorAvatar name={author.name} avatar={null} size={120} className="bg-[#0074E5]/40" />
              )}
            </div>
            <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-4">
              <span className="flex items-center gap-2 text-xs font-semibold tracking-[.14em] text-[#5FB0FF]">
                <Dot />
                ABOUT THE AUTHOR
              </span>
              <h2 className="archivo-expanded m-0 text-[28px] font-medium leading-[1.1] md:text-[34px]">{author.name}</h2>
              {author.role && <span className="text-[15px] text-[#A9B7CC]">{author.role}, Onelink Marketing</span>}
              {author.shortBio && (
                <p className="m-0 max-w-[620px] text-base leading-[1.7] text-[#D5DEEB]">{author.shortBio}</p>
              )}
              <div className="flex flex-wrap gap-3">
                <Link
                  href={`/author/${author.slug}`}
                  className="rounded-full bg-[#0074E5] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0B4FB3]"
                >
                  More from {author.name.split(/\s+/)[0]}
                </Link>
                {author.linkedinUrl && (
                  <a
                    href={author.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-white/30 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    LinkedIn
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Post-specific prose: numbered h2s + design type scale (ArticleBody keeps the rest). */}
      <style>{`
        .post-article { counter-reset: h2; }
        .post-article .blog-content h2 {
          counter-increment: h2;
          font-family: 'Archivo Expanded', sans-serif !important;
          font-weight: 400 !important;
          font-size: 1.625rem !important;
          line-height: 1.25 !important;
          letter-spacing: -0.015em;
          margin: 3.5rem 0 1.125rem !important;
          scroll-margin-top: 110px;
        }
        @media (min-width: 768px) { .post-article .blog-content h2 { font-size: 1.875rem !important; } }
        .post-article .blog-content h2::before {
          content: counter(h2, decimal-leading-zero);
          color: #0074E5;
          font-size: 1rem;
          vertical-align: middle;
          margin-right: 0.75rem;
        }
        .post-article .blog-content h2[data-toc-skip] { counter-increment: none; }
        .post-article .blog-content h2[data-toc-skip]::before { content: none; }
        .post-article .blog-content > :first-child { margin-top: 0 !important; }
      `}</style>
    </>
  )
}
