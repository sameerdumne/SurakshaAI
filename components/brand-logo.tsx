"use client"
import { cn } from "@/lib/utils"

export function BrandLogo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" className="shrink-0">
        <circle cx="12" cy="12" r="11" fill="var(--color-primary)" />
        <path d="M11 7h2v4h4v2h-4v4h-2v-4H7v-2h4V7z" fill="var(--color-primary-foreground)" />
      </svg>
      <span className="text-lg font-semibold tracking-tight">SurakshaAI</span>
    </div>
  )
}
