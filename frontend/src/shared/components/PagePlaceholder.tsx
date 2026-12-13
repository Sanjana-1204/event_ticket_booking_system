interface PagePlaceholderProps {
  title: string;
  description: string;
}

/**
 * Displays a consistent placeholder card for routes that are not yet implemented.
 */
export function PagePlaceholder({ title, description }: PagePlaceholderProps) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-xs">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
      <p className="mt-2 text-sm text-slate-600">{description}</p>
    </section>
  );
}
