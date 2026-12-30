/**
 * Text and rules for the chatbot simulation. No AI is called: every reply is
 * written here. The rules match the real project (chatbot.py and app.py):
 * each call sends system prompt + history + question, and the history grows
 * only after a reply arrives.
 */

export type Provider = "gemini" | "ollama";
export type Message = { from: "you"; text: string } | { from: Provider; text: string };

export const providerName: Record<Provider, string> = { gemini: "Gemini", ollama: "Ollama" };
export const providers: Provider[] = ["gemini", "ollama"];

type Question = { text: string; reply: (provider: Provider, history: Message[]) => string };

export const questions: Question[] = [
  {
    text: "What is an idempotency key?",
    reply: (provider) =>
      provider === "gemini"
        ? "A unique label for one request. If the same request arrives twice, the server returns the first result instead of doing the work again."
        : "It's an ID you send with a request. Same ID, same result, so a retry is safe.",
  },
  {
    text: "Which is bigger, 9.9 or 9.11?",
    reply: (provider) =>
      provider === "gemini"
        ? "9.9. Write it as 9.90 and it's easier to see: 90 hundredths is more than 11."
        : "9.9 is bigger. 9.90 is more than 9.11.",
  },
  {
    text: "What did I ask you first?",
    reply: (provider, history) => {
      const first = history.find((message) => message.from === "you");
      if (!first) return "This is your first question.";
      return provider === "gemini" ? `Your first question was: “${first.text}”` : `You asked: “${first.text}”`;
    },
  },
];

export const failure: Record<Provider, string> = {
  gemini: "Error: Gemini didn't answer. Nothing was added to the history.",
  ollama: "Error: Can't reach Ollama. Nothing was added to the history.",
};

/** Shown when an earlier answer came from the other model. */
export function sharedHistoryNote(provider: Provider, history: Message[]): string {
  const other = history.find((message) => message.from !== "you" && message.from !== provider);
  if (!other || other.from === "you") return "";
  return `${providerName[other.from]} answered earlier. ${providerName[provider]} can still read it.`;
}
