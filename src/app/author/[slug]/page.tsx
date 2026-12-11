import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { authorController, postController } from "@vns-core/core"
import { buildMetadata } from "@vns-core/core/seo/metadata"
import { getMediaUrl } from "@vns-core/core/api/media-url"
import type { AuthorData } from "@vns-core/core/types/author"
import JsonLdScript from "@/components/seo/JsonLdScript"
import { SITE_URL, formatPostDate, readingMinutes } from "@/lib/article"
import AuthorView, { type AuthorPostItem } from "./components/AuthorView"

async function getAuthor(slug: string): Promise<AuthorData | null> {
  return authorController.getBySlug(slug).catch(() => null)
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const author = await getAuthor(slug)
  // Fallback title/description when the author has no DefaultSEO filled in yet.
  const seo = author?.DefaultSEO ?? (author
    ? { id: 0, metaTitle: author.name, metaDescription: author.shortBio, keywords: null }
    : null)
  return buildMetadata(seo, `/author/${author?.slug ?? slug}`) as Metadata
}

/** Person JSON-LD built from the profile when the CMS `seoSchemaJsonld` field is empty. */
function personSchema(a: AuthorData): Record<string, unknown> {
  const sameAs = [a.linkedinUrl, a.xUrl].filter(Boolean)
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${SITE_URL}/author/${a.slug}`,
    mainEntity: {
      "@type": "Person",
      name: a.name,
      ...(a.role && { jobTitle: a.role }),
      ...(a.shortBio && { description: a.shortBio }),
      ...(a.avatar?.url && { image: getMediaUrl(a.avatar.url) }),
      ...(sameAs.length && { sameAs }),
      worksFor: { "@type": "Organization", name: "Onelink Marketing", url: SITE_URL },
    },
  }
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const author = await getAuthor(slug)
  if (!author) redirect("/") // same rule as other unknown slugs on this site

  const posts = await postController.getByAuthor(author.slug).catch(() => [])
  // Only what the client view needs — keeps the article HTML out of the RSC payload.
  const items: AuthorPostItem[] = posts.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    category: p.categories?.[0]?.name ?? null,
    date: formatPostDate(p.publishedAt || p.createdAt),
    minutes: readingMinutes(p.content),
    image: p.featureImage?.url ? getMediaUrl(p.featureImage.url) : null,
  }))

  const schema = author.seoSchemaJsonld && Object.keys(author.seoSchemaJsonld).length > 0
    ? author.seoSchemaJsonld
    : personSchema(author)

  return (
    <>
      <JsonLdScript data={schema} />
      <AuthorView author={author} posts={items} />
    </>
  )
}

export const revalidate = 300
