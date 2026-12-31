import type { SummaryLine } from "@/lib/summary";
import { BodyMap } from "./body-map";
import { Icon } from "./ui";

/** Front view, plus a second view from behind when the back hurts too. */
function SummaryBody({ parts }: { parts: string[] }) {
  const front = parts.filter((part) => part !== "back");
  return (
    <>
      {front.length > 0 && <BodyMap selected={front} className="h-28 shrink-0" />}
      {parts.includes("back") && <BodyMap selected={["back"]} className="h-28 shrink-0" />}
    </>
  );
}

export function SummaryList({ lines }: { lines: SummaryLine[] }) {
  return (
    <dl className="divide-y-2 divide-ink/15 overflow-hidden rounded-2xl border-2 border-ink bg-paper shadow-hard">
      {lines.map((line) => (
        <div key={line.title} className={`flex flex-wrap items-center gap-x-4 gap-y-1 p-4 ${line.important ? "bg-red-100" : ""}`}>
          <dt className="w-24 shrink-0">{line.important && "⚠️ "}{line.title}</dt>
          <dd className="flex flex-1 items-center gap-3 text-xl font-bold">
            {line.bodyPartIds ? <SummaryBody parts={line.bodyPartIds} /> : <Icon className="shrink-0 text-3xl">{line.icons}</Icon>}
            <span>{line.text}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
