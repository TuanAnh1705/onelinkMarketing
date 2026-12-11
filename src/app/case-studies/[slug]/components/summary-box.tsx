"use client"

import { useState } from "react"

const VISIBLE = 2

/** "In short" box — first two takeaways, the rest behind Show more. */
export default function SummaryBox({ lines }: { lines: string[] }) {
  const [open, setOpen] = useState(false)
  if (lines.length === 0) return null
  const shown = open ? lines : lines.slice(0, VISIBLE)

  return (
    <div className="mb-10 rounded-[18px] border border-[#E3E8F0] px-7 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="archivo-expanded text-lg font-medium text-[#000A1D]">
          In <em className="font-normal">short</em>
        </span>
        <span className="text-xs text-[#5B6B85]">Summary</span>
      </div>
      <ul id="post-summary" className="mt-4 flex list-none flex-col gap-2.5 p-0">
        {shown.map((l, i) => (
          <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-[#2A3448]">
            <span aria-hidden="true" className="mt-[9px] h-[7px] w-[7px] flex-none bg-[#0074E5]" />
            {l}
          </li>
        ))}
      </ul>
      {lines.length > VISIBLE && (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="post-summary"
          className="mt-2.5 cursor-pointer border-0 bg-transparent py-2 text-sm font-semibold text-[#0074E5]"
        >
          {open ? "Show less ↑" : "Show more ↓"}
        </button>
      )}
    </div>
  )
}
