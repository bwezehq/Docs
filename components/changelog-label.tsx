import type { ChangelogEntry } from '@/lib/changelog';

const DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** An entry's date, products and kind. */
export function ChangelogLabel({ entry }: { entry: ChangelogEntry }) {
  return (
    <p className="font-mono text-xs uppercase text-fd-muted-foreground">
      <time dateTime={entry.day}>{DAY.format(new Date(entry.day))}</time>
      {` · ${entry.products.map((product) => product.name).join(', ')} · ${entry.kind}`}
    </p>
  );
}
