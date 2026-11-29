import { useState } from "react";
import { Check, Copy, Download, KeyRound } from "lucide-react";
import { Segmented } from "../../ui/Page";
import { btn } from "../../ui/styles";
import { CodeBlock } from "../otp/CodeBlock";
import { COLLECTION_PATH, ENVIRONMENT_PATH, INSIDE, RECIPES, STEPS, curlFor, downloadUrl, importUrl, type Recipe } from "./postman";

/** The API as a Postman collection: to download or import by link, with the steps to use it and the same calls as curl. */
export function PostmanCard({ canManage, onOpenKeys }: { canManage: boolean; onOpenKeys?: () => void }) {
  const [recipe, setRecipe] = useState<Recipe>("person");
  const [copied, setCopied] = useState(false);
  const link = importUrl(COLLECTION_PATH);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* the address is selectable: it can still be copied by hand */
    }
  };
  return (
    <section className="card p-5 sm:p-7 space-y-6" aria-labelledby="postman-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h2 id="postman-title" className="text-[20px] font-semibold">
            Postman collection
          </h2>
          <p className="text-[14.5px] text-fg-2 mt-1 max-w-2xl">
            Every call you need to message people and groups, send files, read chats and manage contacts, ready to run. Open it in Postman, add your key, and send your first message in a few minutes.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={downloadUrl(COLLECTION_PATH)} download className={btn("primary", "sm")}>
            <Download className="w-4 h-4" aria-hidden /> Download collection
          </a>
          <a href={downloadUrl(ENVIRONMENT_PATH)} download className={btn("secondary", "sm")}>
            <Download className="w-4 h-4" aria-hidden /> Download environment
          </a>
        </div>
      </div>

      <div>
        <p className="text-[13px] font-medium text-fg-2 mb-1.5">Or import it by link in Postman (Import, Link)</p>
        <div className="flex items-center gap-2">
          <code aria-label="Collection address" className="flex-1 min-w-0 rounded-2xl bg-surface-2 px-4 py-3 font-mono text-[12.5px] text-fg-2 break-all">
            {link}
          </code>
          <button type="button" onClick={() => void copy()} className={btn("secondary", "sm")}>
            {copied ? <Check className="w-4 h-4" aria-hidden /> : <Copy className="w-4 h-4" aria-hidden />}
            {copied ? "Copied" : "Copy link"}
          </button>
        </div>
        <p className="text-[12.5px] text-fg-3 mt-1.5">The file holds no key and no data of yours. The key stays in your Postman.</p>
      </div>

      <div>
        <h3 className="text-[15px] font-semibold mb-2">Get going</h3>
        <ol className="space-y-1.5 list-decimal list-inside text-[14px] text-fg-2" aria-label="Steps">
          {STEPS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        {canManage && onOpenKeys && (
          <button type="button" onClick={onOpenKeys} className={`${btn("secondary", "sm")} mt-3`}>
            <KeyRound className="w-4 h-4" aria-hidden /> Make an API key
          </button>
        )}
      </div>

      <div>
        <h3 className="text-[15px] font-semibold mb-2">What is inside</h3>
        <ul className="grid gap-2 sm:grid-cols-2" aria-label="Folders in the collection">
          {INSIDE.map(([name, text]) => (
            <li key={name} className="rounded-2xl bg-surface-2 px-4 py-3">
              <p className="text-[14px] font-medium text-fg">{name}</p>
              <p className="text-[13px] text-fg-3">{text}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-[15px] font-semibold">Without Postman: the same calls as curl</h3>
          <Segmented label="Example" items={RECIPES} value={recipe} onChange={setRecipe} />
        </div>
        <CodeBlock label={`curl: ${RECIPES.find((r) => r.key === recipe)?.label}`} code={curlFor(recipe)} />
        <p className="text-[13px] text-fg-3">
          Every send needs an <code className="font-mono">idempotencyKey</code> (any text up to 128 characters): sending the same key again never sends twice, so a retry is safe. Up to 60 messages a minute per company.
        </p>
      </div>
    </section>
  );
}
