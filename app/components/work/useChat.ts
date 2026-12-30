"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { failure, questions, sharedHistoryNote, type Message, type Provider } from "@/lib/chatDemo";
import { ms, prefersReducedMotion, wait } from "@/lib/motion";

/*
 * The chatbot simulation. As in the transfer, every press is decided at once
 * in a ref and the animation only shows the result, so fast presses can't
 * lose, double or reorder messages.
 */

type Stage = "idle" | "out" | "thinking" | "back" | "failed";

export type ChatDemo = ReturnType<typeof useChat>;

export function useChat() {
  const [question, setQuestion] = useState(0);
  const [provider, setProvider] = useState<Provider>("gemini");
  const [history, setHistory] = useState<Message[]>([]);
  const [stage, setStage] = useState<Stage>("idle");
  /** The question on its way, until the call ends. */
  const [asked, setAsked] = useState<string | null>(null);

  const book = useRef<Message[]>([]);
  const run = useRef<{ id: number; failed: boolean; history: Message[] } | null>(null);
  const runSeq = useRef(0);

  /** Snaps the current run to its end state. */
  const finish = useCallback(() => {
    const current = run.current;
    if (!current) return;
    run.current = null;
    setAsked(null);
    setStage(current.failed ? "failed" : "idle");
    setHistory(current.history);
  }, []);

  const send = useCallback(
    async (fail: boolean) => {
      finish();
      const { text, reply } = questions[question];
      // The question and the reply are saved together, and only if a reply came.
      if (!fail) {
        book.current = [...book.current, { from: "you", text }, { from: provider, text: reply(provider, book.current) }];
      }
      const id = ++runSeq.current;
      run.current = { id, failed: fail, history: book.current };
      if (prefersReducedMotion()) return finish();

      const after = async (duration: number) => {
        await wait(duration);
        return run.current?.id === id;
      };
      setAsked(text);
      setStage("idle");
      if (!(await after(40))) return;
      setStage("out");
      if (!(await after(ms.travel))) return;
      setStage("thinking");
      if (!(await after(ms.settle))) return;
      if (!fail) {
        setStage("back");
        if (!(await after(ms.travel))) return;
      }
      finish();
    },
    [finish, provider, question],
  );

  const choose = useCallback(
    (next: Provider) => {
      finish();
      setStage("idle");
      setProvider(next);
    },
    [finish],
  );

  const status = stage === "failed" ? failure[provider] : sharedHistoryNote(provider, history);

  return useMemo(
    () => ({ question, setQuestion, provider, choose, history, stage, asked, status, send, finish }),
    [question, provider, choose, history, stage, asked, status, send, finish],
  );
}
