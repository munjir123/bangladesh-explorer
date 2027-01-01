import { SILHOUETTE_SIZE } from '@/lib/quiz';

export function Silhouette({ path, label }: { path: string; label: string }) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${SILHOUETTE_SIZE} ${SILHOUETTE_SIZE}`}
      className="mx-auto aspect-square w-full max-w-xs rounded-md bg-river p-4 md:max-w-none"
    >
      <path d={path} className="fill-leaf" />
    </svg>
  );
}
