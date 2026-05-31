import { ExternalLink } from 'lucide-react';

type SourceBadgeProps = {
  label: string;
  href?: string;
};

export function SourceBadge({ label, href }: SourceBadgeProps) {
  const content = (
    <span className="inline-flex items-center gap-1 rounded-md border bg-white px-2 py-1 text-xs font-medium text-slate-600">
      {label}
      {href ? <ExternalLink className="h-3 w-3" aria-hidden="true" /> : null}
    </span>
  );

  if (!href) return content;

  return (
    <a href={href} target="_blank" rel="noreferrer" className="hover:underline" aria-label={`Open source ${label}`}>
      {content}
    </a>
  );
}
