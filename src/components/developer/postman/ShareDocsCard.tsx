import { useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { resolveEndpoint } from "../../../services/api";
import { btn } from "../../ui/styles";

/** The address of the public API documentation page: a link anyone can open, to send to a developer or a customer. */
export const docsUrl = () => resolveEndpoint("/docs");

export function ShareDocsCard() {
  const [copied, setCopied] = useState(false);
  const url = docsUrl();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* the address is selectable: it can still be copied by hand */
    }
  };
  return (
    <section className="card p-5 sm:p-7" aria-labelledby="share-docs-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h2 id="share-docs-title" className="text-[20px] font-semibold">
            Share the API docs
          </h2>
          <p className="text-[14.5px] text-fg-2 mt-1 max-w-2xl">One public page with everything a developer needs: keys, sending to people and groups, files, contacts, examples and errors. Anyone with the link can read it. It never shows your key or your data.</p>
        </div>
        <a href={url} target="_blank" rel="noopener noreferrer" className={btn("primary", "sm")}>
          <ExternalLink className="w-4 h-4" aria-hidden /> Open the docs
        </a>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <code aria-label="Docs address" className="flex-1 min-w-0 rounded-2xl bg-surface-2 px-4 py-3 font-mono text-[12.5px] text-fg-2 break-all">
          {url}
        </code>
        <button type="button" onClick={() => void copy()} className={btn("secondary", "sm")}>
          {copied ? <Check className="w-4 h-4" aria-hidden /> : <Copy className="w-4 h-4" aria-hidden />}
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>
    </section>
  );
}
