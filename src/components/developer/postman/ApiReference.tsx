import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import { apiGet } from "../../../services/api";
import { Notice, Pill } from "../../ui/Page";
import { inputCls } from "../../ui/styles";
import { CodeBlock } from "../otp/CodeBlock";
import { METHOD_TONE, filterFolders, richText, type RefRequest, type Reference } from "./reference";

const Rich = ({ text }: { text: string }) => (
  <>
    {richText(text).map((paragraph, i) => (
      <p key={i} className="text-[14px] text-fg-2 leading-relaxed mt-2">
        {paragraph.map((p, j) => (p.kind === "code" ? <code key={j} className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[12.5px]">{p.value}</code> : p.kind === "bold" ? <strong key={j} className="font-medium text-fg">{p.value}</strong> : <span key={j}>{p.value}</span>))}
      </p>
    ))}
  </>
);

function RequestRow({ r }: { r: RefRequest }) {
  return (
    <details className="group rounded-2xl ring-1 ring-line" id={r.id}>
      <summary className="cursor-pointer select-none list-none min-h-11 px-4 py-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 [&::-webkit-details-marker]:hidden">
        <span className={`${METHOD_TONE[r.method]} rounded-lg px-2 py-1 text-[11.5px] font-bold font-mono text-white`}>{r.method}</span>
        <span className="font-mono text-[13px] text-fg break-all">{r.path}</span>
        <span className="text-[13.5px] text-fg-2">{r.name}</span>
        {r.scope && <Pill tone="neutral">key scope: {r.scope}</Pill>}
        <ChevronDown className="w-4 h-4 ml-auto shrink-0 text-fg-3 transition group-open:rotate-180" aria-hidden />
      </summary>
      <div className="px-4 pb-4 space-y-3">
        <Rich text={r.description} />
        {r.query.length > 0 && (
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-wide text-fg-3 mb-1">Query</p>
            <ul className="space-y-1" aria-label={`Query for ${r.name}`}>
              {r.query.map((q) => (
                <li key={q.key} className="text-[13.5px] text-fg-2">
                  <code className="font-mono text-[12.5px] text-fg">{q.key}</code>
                  {q.optional ? <span className="text-fg-3"> (optional)</span> : null} <span className="text-fg-3">e.g.</span> <code className="font-mono text-[12.5px]">{q.value || "…"}</code>
                  {q.description ? <span className="text-fg-3"> · {q.description}</span> : null}
                </li>
              ))}
            </ul>
          </div>
        )}
        {r.body != null && (
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-wide text-fg-3 mb-1">Body (JSON)</p>
            <CodeBlock label={`${r.name} body`} code={JSON.stringify(r.body, null, 2)} />
          </div>
        )}
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-wide text-fg-3 mb-1">Example</p>
          <CodeBlock label={`${r.name} example`} code={r.curl} />
        </div>
        {r.response && (
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-wide text-fg-3 mb-1">
              Response <span className="font-mono normal-case text-[#0f7b57]">{r.response.status}</span>
            </p>
            {r.response.body != null ? <CodeBlock label={`${r.name} response`} code={JSON.stringify(r.response.body, null, 2)} /> : <p className="text-[13.5px] text-fg-3">An empty body.</p>}
          </div>
        )}
      </div>
    </details>
  );
}

/** The API reference, read from the server's own list: how to start, what a key may do, what answers look like, and every request with an example. */
export function ApiReference() {
  const [term, setTerm] = useState("");
  const q = useQuery({ queryKey: ["api-reference"], queryFn: (): Promise<Reference> => apiGet("/api/public/developer/api-reference.json"), staleTime: 10 * 60_000 });
  if (q.isPending) return <div className="card p-6 text-[14px] text-fg-3" aria-busy>Loading the API reference…</div>;
  if (q.error || !q.data) return <Notice tone="error">{(q.error as Error | null)?.message || "The API reference could not be loaded."}</Notice>;
  const ref = q.data;
  const folders = filterFolders(ref.folders, term);
  return (
    <section className="card p-5 sm:p-7 space-y-6" aria-labelledby="reference-title">
      <div>
        <h2 id="reference-title" className="text-[20px] font-semibold">
          API reference
        </h2>
        <p className="text-[14.5px] text-fg-2 mt-1 max-w-2xl">
          Base address <code className="font-mono text-[13px]">{ref.baseUrl}</code>. Send your key in the header <code className="font-mono text-[13px]">{ref.authentication.header}</code>.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-surface-2 p-4">
          <h3 className="text-[14.5px] font-semibold mb-2">What a key may do</h3>
          <ul className="space-y-1.5 text-[13.5px] text-fg-2" aria-label="Key scopes">
            {ref.scopes.map((s) => (
              <li key={s.key}>
                <code className="font-mono text-[12.5px] text-fg">{s.key}</code> · {s.text}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl bg-surface-2 p-4">
          <h3 className="text-[14.5px] font-semibold mb-2">Good to know</h3>
          <ul className="space-y-1.5 text-[13.5px] text-fg-2 list-disc pl-4" aria-label="Good to know">
            {ref.conventions.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-2xl bg-surface-2 p-4">
        <h3 className="text-[14.5px] font-semibold mb-2">Errors</h3>
        <ul className="space-y-1.5 text-[13.5px] text-fg-2" aria-label="Errors">
          {ref.errors.map((e) => (
            <li key={e.status}>
              <code className="font-mono text-[12.5px] text-fg">{e.status}</code> · {e.text}
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-5">
        <input type="search" aria-label="Search the API" placeholder="Search requests: send, group, contact…" value={term} onChange={(e) => setTerm(e.target.value)} className={inputCls} />
        {folders.length === 0 && <p className="text-[14.5px] text-fg-2">Nothing matches “{term.trim()}”.</p>}
        {folders.map((f) => (
          <div key={f.id} aria-label={f.name} role="group" className="space-y-2">
            <h3 className="text-[16px] font-semibold">{f.name}</h3>
            <Rich text={f.description} />
            <div className="space-y-2 pt-1">
              {f.requests.map((r) => (
                <RequestRow key={r.id} r={r} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
