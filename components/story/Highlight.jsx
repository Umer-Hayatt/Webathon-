/**
 * Renders `text`, wrapping every phrase from `highlight` in <em data-hl>.
 * The timelines sweep their colour + underline in through the --hl variable.
 */
export default function Highlight({ text, highlight = [] }) {
  if (!highlight.length) return text;
  const escaped = highlight.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const parts = text.split(new RegExp(`(${escaped.join('|')})`, 'g'));
  return parts.map((part, i) =>
    highlight.includes(part) ? (
      <em key={i} data-hl>
        {part}
      </em>
    ) : (
      part
    )
  );
}
