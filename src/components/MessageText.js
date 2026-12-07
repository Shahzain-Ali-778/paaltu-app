// Shows the AI's text nicely: paragraphs, "- " lists, **bold** and [1] citations
export default function MessageText({ text }) {
  const blocks = [];
  let list = null;

  for (const line of text.split("\n")) {
    const item = line.match(/^\s*[-•*]\s+(.*)/);
    if (item) {
      if (!list) { list = []; blocks.push({ type: "list", items: list }); }
      list.push(item[1]);
    } else {
      list = null;
      if (line.trim()) blocks.push({ type: "p", text: line });
    }
  }

  return (
    <div className="space-y-2">
      {blocks.map((b, i) =>
        b.type === "list" ? (
          <ul key={i} className="list-disc space-y-1 pl-5">
            {b.items.map((it, j) => <li key={j}><Inline text={it} /></li>)}
          </ul>
        ) : (
          <p key={i}><Inline text={b.text} /></p>
        )
      )}
    </div>
  );
}

function Inline({ text }) {
  // Split into **bold**, [1] citations and normal text
  const parts = text.split(/(\*\*[^*]+\*\*|\[\d\])/g);
  return parts.map((part, i) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (/^\[\d\]$/.test(part))
      return (
        <sup key={i} className="ml-0.5 rounded bg-lavender px-1 text-[10px] font-semibold text-ink">
          {part.slice(1, -1)}
        </sup>
      );
    return <span key={i}>{part}</span>;
  });
}
