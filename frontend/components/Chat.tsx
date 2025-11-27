"use client";

import { useState } from "react";
import api, { AskResponse } from "@/lib/api";

type Msg = {
  role: "user" | "assistant";
  content: string;
  sources?: AskResponse["sources"];
};

export default function Chat() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const question = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: question }]);

    try {
      setIsSending(true);
      const res = await api.post<AskResponse>("/api/ask", { question });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.data.answer,
          sources: res.data.sources,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, something went wrong answering that.",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="border border-slate-800 rounded-xl bg-slate-900/60 h-full flex flex-col">
      <div className="border-b border-slate-800 px-4 py-2 text-sm font-semibold">
        Ask the Assistant
      </div>
      <div className="flex-1 overflow-auto px-4 py-3 space-y-3 text-sm">
        {messages.length === 0 && (
          <p className="text-slate-400">
            Ask things like:{" "}
            <span className="italic">
              "Summarize all Nixai Labs onboarding docs."
            </span>
          </p>
        )}
        {messages.map((m, idx) => (
          <div key={idx} className="space-y-1">
            <div
              className={`font-medium ${
                m.role === "user" ? "text-indigo-300" : "text-emerald-300"
              }`}
            >
              {m.role === "user" ? "You" : "Assistant"}
            </div>
            <div className="whitespace-pre-wrap">{m.content}</div>
            {m.sources && m.sources.length > 0 && (
              <details className="mt-1">
                <summary className="cursor-pointer text-xs text-slate-400">
                  Sources ({m.sources.length})
                </summary>
                <div className="mt-1 space-y-2">
                  {m.sources.map((s, i) => (
                    <div
                      key={i}
                      className="border border-slate-800 rounded-md px-2 py-1 text-xs text-slate-300"
                    >
                      <div className="font-semibold">
                        {s.source ?? "Unknown source"}
                      </div>
                      <div className="text-slate-400 mt-1">
                        {s.snippet}...
                      </div>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </div>
        ))}
      </div>
      <form
        onSubmit={handleSend}
        className="border-t border-slate-800 px-3 py-2 flex gap-2"
      >
        <input
          className="flex-1 rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
          placeholder="Ask something about your docs..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button
          type="submit"
          disabled={isSending}
          className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium hover:bg-indigo-400 disabled:opacity-50"
        >
          {isSending ? "Thinking..." : "Ask"}
        </button>
      </form>
    </div>
  );
}
