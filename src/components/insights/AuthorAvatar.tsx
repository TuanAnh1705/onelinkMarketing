import Image from "next/image"
import { getMediaUrl } from "@vns-core/core/api/media-url"
import type { StrapiMedia } from "@vns-core/core/types/strapi"
import { initials } from "@/lib/article"

/** Round author photo (decorative: the name is always printed next to it); initials when no avatar. */
export default function AuthorAvatar({
  name,
  avatar,
  size,
  className = "",
}: {
  name: string
  avatar: StrapiMedia | null | undefined
  size: number
  className?: string
}) {
  const src = avatar?.url ? getMediaUrl(avatar.url) : null
  return (
    <span
      className={`relative flex flex-none items-center justify-center overflow-hidden rounded-full bg-[#0074E5] font-bold text-white ${className}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.3) }}
    >
      {src ? (
        <Image src={src} alt="" fill sizes={`${size}px`} className="object-cover" />
      ) : (
        <span aria-hidden="true">{initials(name)}</span>
      )}
    </span>
  )
}
