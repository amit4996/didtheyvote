import { AlertTriangle } from 'lucide-react';

export function VoiceVoteWarning() {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div>
        <p className="mb-1 font-medium">Voice vote - no individual record</p>
        <p className="text-amber-800">
          This bill was passed by voice vote. Parliament did not record how individual MPs voted. This is a transparency gap; citizens cannot know how their representative voted on this legislation.
          Only MPs who participated in debate are listed below.
        </p>
      </div>
    </div>
  );
}
