import { useState, type ReactNode } from "react";

export type Chapter = { id: string; title: string; body: ReactNode };
export type Part = { title: string; chapters: Chapter[] };

function Box({ label, children }: { label: string; children: ReactNode }) {
  return (
    <aside className="my-6 border-l-2 border-primary pl-5">
      <div className="mb-1.5 text-[13px] font-semibold uppercase tracking-widest text-primary">
        {label}
      </div>
      <div className="[&>p:last-child]:mb-0 [&>ul:last-child]:mb-0 [&>pre:last-child]:mb-0">
        {children}
      </div>
    </aside>
  );
}

export const Key = ({ children }: { children: ReactNode }) => (
  <Box label="À retenir">{children}</Box>
);
export const Trap = ({ children }: { children: ReactNode }) => (
  <Box label="Piège à l'examen">{children}</Box>
);
export const Method = ({ children }: { children: ReactNode }) => (
  <Box label="Méthode">{children}</Box>
);
export const Pattern = ({ children }: { children: ReactNode }) => (
  <p className="!mb-5 text-base text-muted-foreground">
    <span className="font-semibold">Type de question : </span>
    {children}
  </p>
);
export const F = ({ children }: { children: ReactNode }) => <p className="formula">{children}</p>;

export function Video({
  id,
  title,
  channel,
  note,
}: {
  id: string;
  title: string;
  channel: string;
  note: string;
}) {
  const [playing, setPlaying] = useState(false);
  const watchUrl = `https://www.youtube.com/watch?v=${id}`;
  const thumbUrl = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  const embedUrl = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;

  return (
    <figure className="my-6 rounded-[var(--radius)] border border-border bg-card/60 p-4 sm:p-5 print:hidden">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div className="text-[13px] font-semibold uppercase tracking-widest text-primary">
          Vidéo · {channel}
        </div>
        <a
          href={watchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-serif text-sm text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
        >
          Ouvrir sur YouTube ↗
        </a>
      </div>

      <div className="relative aspect-video w-full overflow-hidden rounded-[var(--radius)] border border-border bg-muted">
        {playing ? (
          <iframe
            className="h-full w-full"
            src={embedUrl}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Lire la vidéo : ${title}`}
            className="group relative block h-full w-full cursor-pointer text-left"
          >
            <img
              src={thumbUrl}
              alt={title}
              loading="lazy"
              className="h-full w-full object-cover transition-opacity duration-200 group-hover:opacity-90"
            />
            <span className="pointer-events-none absolute inset-0 bg-foreground/15 transition-colors group-hover:bg-foreground/20" />
            <span className="pointer-events-none absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/95 text-primary shadow-sm transition-transform duration-200 group-hover:scale-105">
              <svg viewBox="0 0 24 24" className="ml-0.5 h-6 w-6 fill-current" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </button>
        )}
      </div>

      <figcaption className="mt-3 font-serif text-sm leading-relaxed text-muted-foreground">
        <strong className="font-semibold text-foreground">{title}</strong> — {note}
      </figcaption>
    </figure>
  );
}
