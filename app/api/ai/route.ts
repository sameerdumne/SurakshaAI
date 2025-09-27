import { NextResponse, type NextRequest } from "next/server"
import { generateText } from "ai"

type PostBody =
  | { action: "translate"; targetLang: string; texts: string[] }
  | { action: "health-chat"; language: string; messages: { role: "user" | "assistant"; content: string }[] }

export async function POST(req: NextRequest) {
  const body = (await req.json()) as PostBody

  if (body.action === "translate") {
    const { targetLang, texts } = body
    const prompt = [
      `You are a translator. Translate each string into ${targetLang}.`,
      `Return ONLY a valid JSON array of strings (no comments or extra keys).`,
      `Do not add explanations. Preserve placeholders and meaning.`,
      `INPUT:`,
      JSON.stringify(texts),
    ].join("\n")

    const { text } = await generateText({
      model: "openai/gpt-5-mini",
      prompt,
      temperature: 0.2,
      maxTokens: 500,
    })

    let translations: string[] = []
    try {
      const cleaned = text.trim().replace(/^```json\n?|\n?```$/g, "")
      translations = JSON.parse(cleaned)
    } catch {
      translations = texts
    }
    return NextResponse.json({ translations })
  }

  if (body.action === "health-chat") {
    const { messages, language } = body
    const conversation = messages.map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`).join("\n")

    const system = [
      `You are SurakshaAI, a helpful health awareness assistant.`,
      `Answer in ${language}.`,
      `Provide clear, educational information about diseases, prevention, and when to seek care.`,
      `Do NOT provide medical diagnosis or treatment plans. Encourage consulting a qualified professional.`,
      `Keep answers concise and easy to understand.`,
    ].join(" ")

    const disclaimer =
      "\n\nNote: This is general information only and not a medical diagnosis. Please consult a qualified healthcare professional for personal medical advice."

    const { text } = await generateText({
      model: "openai/gpt-5-mini",
      prompt: `${system}\n\nConversation so far:\n${conversation}\n\nAssistant:`,
      temperature: 0.4,
      maxTokens: 400,
    })

    return NextResponse.json({ text: `${text.trim()}${disclaimer}` })
  }

  return new NextResponse("Unsupported action", { status: 400 })
}
