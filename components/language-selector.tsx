"use client"
import { Button } from "@/components/ui/button"
import { BrandLogo } from "./brand-logo"

export type Language = { code: "en" | "es" | "hi" | "mr"; label: "English" | "Español" | "हिन्दी" | "Marathi" }

const LANGUAGES: Language[] = [
  { code: "en", label: "English" },
  { code: "es", label: "Español" },
  { code: "hi", label: "हिन्दी" },
  { code: "mr", label: "Marathi" },
]

export function LanguageSelector({
  onSelect,
}: {
  onSelect: (lang: Language) => void
}) {
  return (
    <main className="min-h-[calc(100svh-0px)] flex items-center justify-center p-6">
      <div className="w-full max-w-lg rounded-xl border bg-card p-6 shadow-sm">
        <header className="mb-6 flex items-center justify-between">
          <BrandLogo />
        </header>

        <div className="space-y-2">
          <h1 className="text-balance text-2xl font-semibold">Welcome</h1>
          <p className="text-muted-foreground">Please select your preferred language to continue.</p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          {LANGUAGES.map((lang) => (
            <Button key={lang.code} className="h-12" onClick={() => onSelect(lang)} aria-label={`Select ${lang.label}`}>
              {lang.label}
            </Button>
          ))}
        </div>
      </div>
    </main>
  )
}
