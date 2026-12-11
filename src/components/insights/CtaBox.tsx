import Link from "next/link"
import type { ArticleCtaData } from "@vns-core/core/types/article-cta"

const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
    <path d="M7 17L17 7M8 7h9v9" />
  </svg>
)

/** `*word*` in the CMS heading → emphasised span (plain text otherwise, never raw HTML). */
function Heading({ text, emClass }: { text: string; emClass: string }) {
  return (
    <>
      {text.split("*").map((part, i) =>
        i % 2 ? <em key={i} className={emClass}>{part}</em> : part,
      )}
    </>
  )
}

function CtaButton({ cta, className }: { cta: ArticleCtaData; className: string }) {
  const body = (
    <>
      {cta.buttonLabel}
      <Arrow />
    </>
  )
  return cta.buttonUrl.startsWith("/") || cta.buttonUrl.startsWith("#") ? (
    <Link href={cta.buttonUrl} className={className}>{body}</Link>
  ) : (
    <a href={cta.buttonUrl} target="_blank" rel="noopener noreferrer" className={className}>{body}</a>
  )
}

/**
 * One `Article CTA Box` from strapi-olma, drawn where the editor inserted it with the
 * CKEditor "CTA Box" button. Nothing here is hard-coded: copy, link and variant all
 * come from the CMS (design: light = "CTA box Light", dark = "CTA box Dark").
 */
export default function ArticleCta({ cta }: { cta: ArticleCtaData }) {
  if (cta.variant === "dark") {
    return (
      <div className="my-10 flex flex-col items-start gap-4 overflow-hidden rounded-[22px] bg-[#000A1D] bg-[repeating-radial-gradient(circle_at_95%_130%,rgba(95,176,255,0)_0_30px,rgba(95,176,255,.09)_30px_31px),radial-gradient(70%_100%_at_95%_120%,#1458C9_0%,rgba(7,42,107,.6)_45%,rgba(0,10,29,0)_75%)] px-7 py-10 text-white md:px-10 md:py-11">
        <p className="archivo-expanded m-0 max-w-[560px] text-[26px] font-medium leading-[1.15] text-[#5FB0FF] md:text-[32px]">
          <Heading text={cta.heading} emClass="not-italic text-white" />
        </p>
        {cta.description && (
          <p className="m-0 max-w-[500px] text-base leading-relaxed text-[#C3CFE0]">{cta.description}</p>
        )}
        <CtaButton
          cta={cta}
          className="mt-3 flex items-center gap-2.5 rounded-full bg-white px-6 py-4 text-[15px] font-semibold text-[#000A1D]! no-underline! transition-colors hover:bg-[#E8F1FD]"
        />
      </div>
    )
  }
  return (
    <div className="my-9 flex flex-wrap items-center justify-between gap-x-10 gap-y-6 rounded-[22px] border border-[#CFE0F7] bg-[#EEF4FD] bg-[repeating-radial-gradient(circle_at_100%_50%,rgba(0,116,229,0)_0_26px,rgba(0,116,229,.09)_26px_27px)] p-7 md:p-9">
      <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-3">
        <p className="archivo-expanded m-0 text-[22px] font-medium leading-tight text-[#000A1D] md:text-[26px]">
          <Heading text={cta.heading} emClass="font-normal text-[#0074E5]" />
        </p>
        {cta.description && <p className="m-0 text-[15px] leading-relaxed text-[#2A3448]">{cta.description}</p>}
      </div>
      <CtaButton
        cta={cta}
        className="flex flex-none items-center gap-2.5 rounded-full bg-[#000A1D] px-6 py-4 text-[15px] font-semibold text-white! no-underline! transition-colors hover:bg-[#0B4FB3]"
      />
    </div>
  )
}
