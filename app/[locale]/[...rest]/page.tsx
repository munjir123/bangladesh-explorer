import { notFound } from 'next/navigation';

/** One address is built in advance: the static build turns it into 404.html. */
export function generateStaticParams() {
  return [{ rest: ['404'] }];
}

/** Sends unknown addresses to the translated not-found page. */
export default function CatchAllPage() {
  notFound();
}
