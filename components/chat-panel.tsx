"use client";

import { useState } from 'react';
import { Bot, SendHorizonal, User2 } from 'lucide-react';

type Message = {
  id?: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
};

export function ChatPanel({ initialMessages }: { initialMessages: Message[] }) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState('');
  const [pending, setPending] = useState(false);

  async function send() {
    if (!input.trim() || pending) return;
    const outgoing = { role: 'user' as const, content: input.trim() };
    setMessages((current) => [...current, outgoing]);
    setPending(true);

    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: outgoing.content }),
    });

    const data = await response.json();
    setMessages((current) => [...current, { role: 'assistant', content: data.reply ?? 'No reply.' }]);
    setInput('');
    setPending(false);
  }

  return (
    <div className="flex min-h-[620px] flex-col overflow-hidden rounded-[28px] border border-slate-200/80 bg-white/70">
      <div className="border-b border-slate-200/80 bg-slate-50/80 px-5 py-4">
        <div className="text-sm font-semibold text-slate-900">Conversation</div>
        <div className="mt-1 text-sm text-slate-500">Try: “add 2 cans of chickpeas”, “used oat milk”, “what am I low on?”</div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto bg-[linear-gradient(180deg,rgba(248,250,252,0.75),rgba(255,255,255,0.88))] p-5">
        {messages.length ? messages.map((message, index) => {
          const isUser = message.role === 'user';
          const isAssistant = message.role === 'assistant';

          return (
            <div key={`${message.role}-${index}`} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex max-w-[90%] items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
                <div className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl ${isUser ? 'bg-slate-900 text-white' : 'bg-blue-100 text-blue-700'}`}>
                  {isUser ? <User2 className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>
                <div className={`rounded-3xl px-4 py-3 text-sm leading-6 shadow-sm ${isUser ? 'bg-slate-900 text-white' : isAssistant ? 'border border-slate-200 bg-white text-slate-800' : 'bg-amber-50 text-amber-900'}`}>
                  {message.content}
                </div>
              </div>
            </div>
          );
        }) : (
          <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/70 p-8 text-center text-sm text-slate-500">
            No messages yet. Say something useful and the pantry will stop being a mystery box.
          </div>
        )}
      </div>

      <div className="border-t border-slate-200/80 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            className="min-h-12 flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-100"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Update pantry by chat"
            onKeyDown={(e) => { if (e.key === 'Enter') void send(); }}
          />
          <button className="inline-flex items-center justify-center gap-2 rounded-2xl bg-ink px-5 py-3 font-semibold text-white transition hover:translate-y-[-1px] disabled:opacity-60" onClick={() => void send()} disabled={pending}>
            {pending ? 'Sending...' : 'Send'}
            <SendHorizonal className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
