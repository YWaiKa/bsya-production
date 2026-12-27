import { useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { t, en, type Testimonial } from "./shared";

export default function ClientNotes({ quotes }: { quotes: Testimonial[] }) {
  const [index, select] = useState(0);
  const entries = Array.isArray(quotes)
    ? quotes.filter((q) => q?.quote?.trim() && q.author?.trim() && q.project?.trim())
    : [];
  if (!entries.length) return null;
  const note = entries[index % entries.length];
  return (
    <section className="clientNotes" aria-labelledby="notes-heading">
      <div>
        <h2 id="notes-heading">{t("Отзывы клиентов", "Client notes")}</h2>
        {entries.length > 1 && <div className="row">
          <button className="icon" aria-label={t("Предыдущий отзыв","Previous review")} onClick={() => select((index + entries.length - 1) % entries.length)}><ArrowLeft /></button>
          <small>{index + 1} / {entries.length}</small>
          <button className="icon" aria-label={t("Следующий отзыв","Next review")} onClick={() => select((index + 1) % entries.length)}><ArrowRight /></button>
        </div>}
      </div>
      <figure aria-live="polite">
        <blockquote key={index}>{(en && note.quoteEn) || note.quote}</blockquote>
        <figcaption>
          <strong>{note.author}</strong> · {note.project}
          {note.source && /^https:\/\/[^/\s]+/.test(note.source) &&
            <a href={note.source} target="_blank" rel="noopener noreferrer">{t("Оригинал", "Source")} <ArrowUpRight /></a>}
        </figcaption>
      </figure>
    </section>
  );
}
