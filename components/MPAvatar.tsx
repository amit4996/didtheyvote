import { initials } from '@/lib/utils';

function getPartyColor(party: string): string {
  const colors: Record<string, string> = {
    BJP: 'bg-orange-500',
    INC: 'bg-blue-600',
    AAP: 'bg-sky-500',
    TMC: 'bg-green-600',
    DMK: 'bg-red-600',
    SP: 'bg-rose-600',
    BSP: 'bg-indigo-700',
    default: 'bg-slate-500'
  };
  return colors[party] || colors.default;
}

export function MPAvatar({ name, party, size = 'md' }: { name: string; party: string; size?: 'sm' | 'md' | 'lg' }) {
  const sizeClass = size === 'lg' ? 'h-16 w-16 text-xl' : size === 'sm' ? 'h-9 w-9 text-xs' : 'h-12 w-12 text-sm';
  return (
    <div className={`${sizeClass} ${getPartyColor(party)} flex shrink-0 items-center justify-center rounded-full font-bold text-white`} aria-hidden="true">
      {initials(name)}
    </div>
  );
}
