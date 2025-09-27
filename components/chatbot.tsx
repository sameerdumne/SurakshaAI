"use client"

import React from "react"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Language } from "./language-selector"

type Message = {
  id: string
  role: "user" | "assistant"
  content: string
}

type PromptItem = {
  id: "cold" | "cough" | "fever" | "local"
  text: string
  reply: string
}

const BASE_PROMPTS: PromptItem[] = [
  {
    id: "cold",
    text: "Tell me about the Common Cold",
    reply:
      "The common cold is a mild, short-term infection usually caused by viruses like rhinovirus. Typical symptoms include runny or stuffy nose, sneezing, sore throat, mild cough, and low-grade fever. Most colds improve within 7–10 days. Rest, stay hydrated, and consider warm fluids like soup or tea. Over-the-counter remedies may help with symptoms, but antibiotics are not needed for viral colds. See a doctor if symptoms last beyond 10 days, worsen, or you have trouble breathing, high fever, chest pain, or severe sore throat.",
  },
  {
    id: "cough",
    text: "Symptoms and Care for a Cough",
    reply:
      "A cough can be caused by infections, allergies, asthma, or irritation. If you have a mild cough, drink warm fluids, rest, and consider honey (for adults and children over 1 year). A humidifier can ease throat irritation. If the cough lasts more than 3 weeks, is accompanied by high fever, blood in mucus, chest pain, or breathing difficulty, seek medical care. Avoid smoking and strong fumes. If you wheeze or have known asthma, follow your inhaler plan and consult your doctor.",
  },
  {
    id: "fever",
    text: "What should I do if I have a Fever?",
    reply:
      "For a fever, focus on comfort and hydration. Wear light clothing, drink water or oral rehydration solutions, and rest. You may use fever reducers like paracetamol (acetaminophen) as directed on the label. Seek medical advice if fever is 103°F (39.4°C) or higher, lasts more than 3 days, or is accompanied by confusion, stiff neck, severe headache, rash, persistent vomiting, chest pain, or breathing difficulty. For infants and older adults, consult a healthcare professional early.",
  },
  {
    id: "local",
    text: "Common Illnesses in my Area",
    reply:
      "While I cannot access real-time local data, common seasonal illnesses often include the flu, viral fevers, colds, and stomach infections. To stay informed, check your local public health department or trusted clinics for alerts. Keep vaccinations up to date, wash hands regularly, avoid close contact with sick individuals, and maintain good sleep and nutrition. If you notice unusual symptoms or a sudden increase in illness around you, contact a healthcare provider for guidance.",
  },
]

// Simple fetcher
async function postJSON<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(await res.text())
  return (await res.json()) as T
}

export function Chatbot({ language }: { language: Language }) {
  const [messages, setMessages] = React.useState<Message[]>(() => [
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hello! I am your health assistant. How can I help you today? You can ask me a question or select one of the topics below.",
    },
  ])
  const [input, setInput] = React.useState("")
  const [sending, setSending] = React.useState(false)
  const endRef = React.useRef<HTMLDivElement | null>(null)

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [messages])

  // Translate prompt texts and replies when language changes (skip for English)
  const { data: translated, isLoading: translating } = useSWR(
    language.code === "en" ? null : ["translate-prompts", language.code],
    async () => {
      const textsToTranslate = BASE_PROMPTS.flatMap((p) => [p.text, p.reply])
      const result = await postJSON<{ translations: string[] }>("/api/ai", {
        action: "translate",
        targetLang: language.label,
        texts: textsToTranslate,
      })
      return result.translations
    },
  )

  const prompts: PromptItem[] =
    language.code === "en" || !translated || translated.length !== BASE_PROMPTS.length * 2
      ? BASE_PROMPTS
      : BASE_PROMPTS.map((p, i) => ({
          id: p.id,
          text: translated[i * 2],
          reply: translated[i * 2 + 1],
        }))

  const handlePrompt = (promptId: PromptItem["id"]) => {
    const prompt = prompts.find((p) => p.id === promptId)!
    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      content: prompt.text,
    }
    const botMsg: Message = {
      id: `b-${Date.now()}`,
      role: "assistant",
      content: prompt.reply,
    }
    setMessages((prev) => [...prev, userMsg, botMsg])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const content = input.trim()
    if (!content) return

    const userMsg: Message = { id: `u-${Date.now()}`, role: "user", content }
    setMessages((prev) => [...prev, userMsg])
    setInput("")
    setSending(true)
    try {
      const { text } = await postJSON<{ text: string }>("/api/ai", {
        action: "health-chat",
        language: language.label,
        messages: [...messages, userMsg].map(({ role, content }) => ({ role, content })),
      })
      const botMsg: Message = { id: `b-${Date.now()}`, role: "assistant", content: text }
      setMessages((prev) => [...prev, botMsg])
    } catch (err) {
      const botMsg: Message = {
        id: `b-${Date.now()}`,
        role: "assistant",
        content:
          "Sorry, I had trouble responding. Please try again. Note: This is general information only and not a medical diagnosis.",
      }
      setMessages((prev) => [...prev, botMsg])
    } finally {
      setSending(false)
    }
  }

  return (
    <main className="min-h-[calc(100svh-0px)] flex flex-col">
      <header className="border-b bg-card">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-6 py-4">
          <h1 className="text-lg font-semibold">SurakshaAI</h1>
          <div
            className="rounded-md bg-secondary px-3 py-1 text-sm text-secondary-foreground"
            aria-label="Selected language"
          >
            {language.label}
          </div>
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 pb-20 pt-4">
        {/* Chat window */}
        <div
          role="log"
          aria-live="polite"
          aria-relevant="additions"
          className="flex-1 overflow-y-auto rounded-xl border bg-card p-4"
        >
          <ul className="flex flex-col gap-3">
            {messages.map((m) => (
              <li key={m.id} className={cn("flex w-full", m.role === "user" ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[80%] rounded-2xl px-4 py-2 text-sm shadow-sm",
                    m.role === "user"
                      ? "bg-primary text-primary-foreground rounded-br-sm"
                      : "bg-muted text-muted-foreground rounded-bl-sm",
                  )}
                >
                  {m.content}
                </div>
              </li>
            ))}
          </ul>
          <div ref={endRef} />
        </div>

        {/* Prompt buttons */}
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {prompts.map((p) => (
            <Button
              key={p.id}
              variant="outline"
              className="justify-start text-left bg-transparent"
              onClick={() => handlePrompt(p.id)}
              aria-label={p.text}
              disabled={translating}
            >
              {p.text}
            </Button>
          ))}
        </div>

        {/* Free-form input */}
        <form onSubmit={handleSubmit} className="mt-4 flex items-center gap-2">
          <label htmlFor="chat-input" className="sr-only">
            Ask about diseases
          </label>
          <input
            id="chat-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              language.code === "en" ? "Type your health question…" : "Type your health question…" // kept simple; prompt gets answered in selected language
            }
            className="flex-1 rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="Message input"
            disabled={sending}
          />
          <Button type="submit" disabled={sending}>
            {sending ? "Sending…" : "Send"}
          </Button>
        </form>
      </section>

      {/* Disclaimer */}
      <footer className="mt-auto border-t bg-card">
        <div className="mx-auto w-full max-w-3xl px-6 py-4">
          <p className="text-pretty text-sm text-muted-foreground">
            Disclaimer: This information is for educational purposes only and is not a substitute for professional
            medical advice. Always consult a doctor or qualified healthcare provider for any health concerns.
          </p>
        </div>
      </footer>
    </main>
  )
}
