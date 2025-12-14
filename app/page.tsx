"use client"

import React from "react"
import { LanguageSelector, type Language } from "@/components/language-selector"
import { Chatbot } from "@/components/chatbot"
import { BrandLogo } from "@/components/brand-logo"

export default function HomePage() {
  const [language, setLanguage] = React.useState<Language | null>(null)

  return (
    <div className="min-h-svh bg-background text-foreground">
      {!language ? (
        <div className="animate-in fade-in-50 duration-300">
          <div className="mx-auto w-full max-w-3xl px-6 pt-8 pb-4">
            <BrandLogo />
          </div>
          hihihihihi
          <LanguageSelector onSelect={(lang) => setLanguage(lang)} />
        </div>
      ) : (
        <div className="animate-in fade-in-50 duration-300">
          <Chatbot language={language} />
        </div>
      )}
    </div>
  )
}
