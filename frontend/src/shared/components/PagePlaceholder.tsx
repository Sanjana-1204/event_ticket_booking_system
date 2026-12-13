interface PagePlaceholderProps {
  title: string;
  description: string;
}

/**
 * Displays a consistent placeholder card for routes that are not yet implemented.
 */
export function PagePlaceholder({ title, description }: PagePlaceholderProps) {
  return (
    <section className="rounded-lg border border-terminal-border bg-terminal-surface p-6">
      <h1 className="text-2xl font-semibold tracking-tight text-terminal-text">{title}</h1>
      <p className="mt-2 text-sm text-terminal-muted">{description}</p>
    </section>
  );
}
