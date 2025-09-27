"use client"

import { useState } from "react"
import { BrandLogo } from "@/components/brand-logo"
import { LanguageSelector, type Language } from "@/components/language-selector"
import { Chatbot } from "@/components/chatbot"

export default function HealthPage() {
  const [language, setLanguage] = useState<Language>({ code: "en", label: "English" })

  return (
    <main className="min-h-dvh bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto max-w-3xl px-4 py-4 flex items-center gap-3">
          <BrandLogo />
          <div>
            <h1 className="text-xl font-semibold text-balance">SurakshaAI — Health Awareness Chatbot</h1>
            <p className="text-sm text-muted-foreground">
              Learn about common diseases. For educational use only — not a substitute for professional medical advice.
            </p>
          </div>
          <div className="ms-auto">
            <LanguageSelector value={language} onChange={setLanguage} />
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-4 py-6">
        <Chatbot language={language} />
        <p className="mt-6 text-xs text-muted-foreground">
          This chatbot is for informational purposes only and does not provide medical diagnosis or treatment. Always
          consult a qualified healthcare professional for medical concerns.
        </p>
      </section>
    </main>
  )
}
