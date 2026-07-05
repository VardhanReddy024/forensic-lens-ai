"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Send, Bot, User, Sparkles } from "lucide-react";
import { Card, Spinner } from "@/components/ui";
import { api } from "@/lib/api";
import { answerCaseQuestion, getChat, replaceChatMessage, saveChatMessage } from "@/lib/storage";
import type { CaseData, ChatMessage } from "@/lib/types";

const SUGGESTIONS = [
  "Summarize this case.",
  "Why is this suspicious?",
  "What evidence supports this conclusion?",
  "Generate FIR summary.",
  "Generate court report.",
  "Recommend next steps.",
];

export default function ChatTab({ caseData }: { caseData: CaseData }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setMessages(getChat(caseData.id)), 0);
    return () => window.clearTimeout(timer);
  }, [caseData.id]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, sending]);

  async function send(text: string) {
    if (!text.trim() || sending) return;
    setInput("");
    const userMessage = saveChatMessage(caseData.id, "user", text);
    setMessages((m) => [...m, userMessage]);
    setSending(true);
    try {
      const localReply = answerCaseQuestion(caseData.id, text);
      setMessages((m) => [...m, localReply]);
      const ai = await api<{ answer: string | null }>("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({
          question: text,
          caseName: caseData.name,
          description: caseData.description,
          officerName: caseData.officerName,
          report: caseData.report,
        }),
      }).catch(() => ({ answer: null }));
      if (ai.answer) {
        const updated = replaceChatMessage(localReply.id, ai.answer);
        if (updated) setMessages((m) => m.map((message) => (message.id === updated.id ? updated : message)));
      }
    } catch {
      const fallback = saveChatMessage(caseData.id, "assistant", "Sorry, I couldn't process that. Please try again.");
      setMessages((m) => [...m, fallback]);
    } finally {
      setSending(false);
    }
  }

  return (
    <Card className="flex h-[70vh] flex-col p-0">
      <div className="flex items-center gap-3 border-b px-6 py-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl btn-primary"><Bot size={20} /></div>
        <div>
          <h3 className="font-semibold text-white">Ask the Investigation Agent</h3>
          <p className="text-xs text-[var(--muted)]">{caseData.report ? "Grounded in this case's analysis" : "Run the investigation for grounded answers"}</p>
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-6">
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <Sparkles size={30} className="mb-3 text-[var(--accent2)]" />
            <p className="text-white">Ask anything about this investigation.</p>
            <p className="mt-1 text-sm text-[var(--muted)]">Try one of the prompts below.</p>
          </div>
        )}
        {messages.map((m) => (
          <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
            <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${m.role === "user" ? "bg-white/10" : "btn-primary"}`}>
              {m.role === "user" ? <User size={16} /> : <Bot size={16} />}
            </div>
            <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${m.role === "user" ? "bg-[var(--accent)]/20 text-white" : "glass text-[var(--muted)]"}`}>
              <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
            </div>
          </motion.div>
        ))}
        {sending && (
          <div className="flex gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg btn-primary"><Bot size={16} /></div>
            <div className="glass flex items-center gap-2 rounded-2xl px-4 py-3 text-sm text-[var(--muted)]"><Spinner size={14} /> Reasoning...</div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {messages.length === 0 && (
        <div className="flex flex-wrap gap-2 px-6 pb-3">
          {SUGGESTIONS.map((s) => (
            <button key={s} onClick={() => send(s)} className="glass glass-hover rounded-full px-3 py-1.5 text-xs text-white">{s}</button>
          ))}
        </div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex items-center gap-3 border-t p-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about this case..."
          className="flex-1 rounded-xl border bg-white/5 px-4 py-2.5 text-sm text-white placeholder-[var(--muted)] outline-none focus:border-[var(--accent)]"
        />
        <button type="submit" disabled={sending || !input.trim()} className="btn-primary flex h-11 w-11 items-center justify-center rounded-xl">
          <Send size={16} />
        </button>
      </form>
    </Card>
  );
}
