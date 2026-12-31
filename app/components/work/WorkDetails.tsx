import type { ReactNode } from "react";
import { totalOf } from "@/lib/ledger";
import { formatRupees } from "@/lib/money";
import type { Project } from "@/lib/projects";
import { tidy } from "@/lib/text";
import { ExternalLink, LedgerRow } from "../ui";
import { speaker } from "./ChatStage";
import type { ChatDemo } from "./useChat";
import type { LedgerDemo } from "./useLedger";

/** What "How it works" opens, below the stage. */
export default function WorkDetails({ project, ledger, chat }: { project: Project; ledger: LedgerDemo; chat: ChatDemo }) {
  const study = project.caseStudy;
  return (
    <>
      <h3 className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">{project.title}</h3>
      <p className="mt-1 text-muted">{project.subtitle}</p>
      {[project.summary, ...(project.details ?? [])].map((text) => (
        <p key={text} className="mt-4 max-w-[68ch] leading-relaxed">
          {tidy(text)}
        </p>
      ))}

      {project.hidden === "ai" && (
        <Part title={`History: ${chat.history.length} messages`}>
          <ol data-history aria-label="Chat history" className="max-w-[68ch] space-y-4">
            {chat.history.map((message, i) => (
              <li key={i}>
                <span className="block text-muted">{speaker(message.from)}</span>
                {tidy(message.text)}
              </li>
            ))}
          </ol>
        </Part>
      )}

      {study && (
        <>
          <div className="grid gap-x-16 lg:grid-cols-2">
            <Part title="Request path">
              <p className="text-muted">POST /v1/api/transaction, in order.</p>
              <ol aria-label="Request flow" className="mt-3">
                {study.flow.map((step, i) => (
                  <li key={step} className="flex gap-4 py-1.5">
                    <span className="font-mono text-muted">{String(i + 1).padStart(2, "0")}</span>
                    {tidy(step)}
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-muted">If any step inside the transaction fails, nothing is written.</p>
            </Part>
            <Part title="Ledger">
              <LedgerTable demo={ledger} />
            </Part>
          </div>
          <dl className="mt-10 border-t border-line">
            <LedgerRow label="Problem">{tidy(study.problem)}</LedgerRow>
            <LedgerRow label="Approach">{tidy(study.approach)}</LedgerRow>
            <LedgerRow label="Hardest part">{tidy(study.hardest)}</LedgerRow>
            <LedgerRow label="Result">
              <ul className="space-y-2">
                {study.result.map((line) => (
                  <li key={line} className="flex gap-3">
                    <span aria-hidden="true" className="font-mono">
                      ✓
                    </span>
                    <span>{tidy(line)}</span>
                  </li>
                ))}
              </ul>
            </LedgerRow>
          </dl>
          <figure className="mt-8 max-w-[68ch]">
            <pre
              tabIndex={0}
              aria-label="Code that locks the sender"
              className="overflow-x-auto border-l-4 border-line pl-4 font-mono text-sm leading-6 sm:pl-5"
            >
              <code>{study.code.text}</code>
            </pre>
            <figcaption className="mt-4 leading-relaxed">
              {study.code.note} <ExternalLink href={study.code.href}>See the file on GitHub</ExternalLink>
            </figcaption>
          </figure>
        </>
      )}
    </>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h4 className="mb-3 font-medium">{title}</h4>
      {children}
    </section>
  );
}

/** The same book the stage writes to. Only committed rows count towards the totals. */
function LedgerTable({ demo }: { demo: LedgerDemo }) {
  const { entries, rows } = demo;
  const posted = entries.filter((e) => rows[e.txn] === "posted");
  const [debits, credits] = [totalOf(posted, "DEBIT"), totalOf(posted, "CREDIT")];

  return (
    // A fixed height, so it never grows under the visitor.
    <div role="region" aria-label="Ledger" tabIndex={0} className="h-80 overflow-y-auto">
      <table className="w-full border-separate border-spacing-0 font-mono">
        <caption className="sr-only">Ledger entries for this simulation</caption>
        <thead>
          <tr className="text-left text-muted *:sticky *:top-0 *:border-b *:border-ink *:bg-panel *:py-2 *:font-normal">
            <th scope="col" className="w-20 pr-2">#</th>
            <th scope="col" className="pr-2">Account</th>
            <th scope="col" className="pr-2">Type</th>
            <th scope="col" className="text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((e) => {
            const state = rows[e.txn] ?? "posted";
            return (
              <tr
                key={`${e.txn}-${e.type}`}
                className={`*:py-2 ${state === "reserved" ? "invisible" : state === "pending" ? "text-muted" : ""} ${
                  e.type === "CREDIT" ? "*:border-b *:border-line" : ""
                }`}
              >
                <td className="pr-2 text-muted">
                  {e.type !== "DEBIT" ? (
                    ""
                  ) : state === "pending" ? (
                    <span className="border-b border-dashed border-muted">Pending</span>
                  ) : (
                    e.txn
                  )}
                </td>
                <td className="pr-2">
                  <span className="max-sm:sr-only">Account </span>
                  {e.account}
                </td>
                <td className="pr-2">{e.type}</td>
                <td className="text-right tabular-nums">{formatRupees(e.paise)}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot className="sticky bottom-0 bg-panel">
          <tr className="*:border-t *:border-ink *:pt-2">
            <th scope="row" colSpan={3} className="text-left font-normal text-muted">Total debits</th>
            <td className="text-right tabular-nums">{formatRupees(debits)}</td>
          </tr>
          <tr>
            <th scope="row" colSpan={3} className="text-left font-normal text-muted">Total credits</th>
            <td className="text-right tabular-nums">{formatRupees(credits)}</td>
          </tr>
          <tr>
            <td colSpan={4} className="pt-1">
              {debits === credits ? "Balanced: debits equal credits" : "Not balanced"}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
