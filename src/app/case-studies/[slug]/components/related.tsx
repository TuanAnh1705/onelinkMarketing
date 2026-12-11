import Link from "next/link"
import type { PostData } from "@vns-core/core/types/post"
import { readingMinutes } from "@/lib/article"

/** "keep reading" — numbered list of up to 3 other posts. */
export function RelatedPosts({ posts }: { posts: PostData[] }) {
  if (!posts || posts.length === 0) return null

  return (
    <section className="mx-auto max-w-[1120px] px-5 py-16 md:px-8 md:py-20">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h2 className="archivo-expanded m-0 text-[28px] font-normal text-[#000A1D] md:text-4xl">
          <em>keep</em> reading
        </h2>
        <Link href="/case-studies" className="text-sm font-semibold text-[#0074E5] hover:text-[#0B4FB3]">
          All insights →
        </Link>
      </div>
      {posts.map((post, i) => (
        <Link
          key={post.id}
          href={`/${post.slug}`}
          className="group flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#E3E8F0] py-6 text-[#000A1D]"
        >
          <span className="w-8 text-sm font-bold text-[#0074E5]">{String(i + 1).padStart(2, "0")}</span>
          <span className="archivo-expanded min-w-0 flex-[1_1_360px] text-lg font-medium leading-snug transition-colors group-hover:text-[#0074E5] md:text-xl">
            {post.title}
          </span>
          <span className="w-[200px] text-[13px] text-[#5B6B85]">
            {[post.categories?.[0]?.name, `${readingMinutes(post.content)} min`].filter(Boolean).join(" · ")}
          </span>
          <span aria-hidden="true" className="text-xl transition-transform group-hover:translate-x-1">→</span>
        </Link>
      ))}
    </section>
  )
}
