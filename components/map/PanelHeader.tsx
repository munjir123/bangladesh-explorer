import { useLocale } from 'next-intl';
import { useEffect, useRef } from 'react';
import { localName } from '@/lib/format';
import type { Place } from '@/lib/types';

interface Props {
  place: Place;
  color: string;
  backLabel: string;
  onBack: () => void;
}

export function PanelHeader({ place, color, backLabel, onBack }: Props) {
  const locale = useLocale();
  const otherLocale = locale === 'bn' ? 'en' : 'bn';
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The content this panel replaces is gone, so move focus (and screen readers) here.
  useEffect(() => headingRef.current?.focus({ preventScroll: true }), [place.id]);

  return (
    <>
      <button type="button" onClick={onBack} className="min-h-11 font-semibold text-leaf">
        <span aria-hidden>← </span>
        {backLabel}
      </button>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mt-2 border-l-8 pl-3 font-display text-3xl leading-snug outline-none"
        style={{ borderColor: color }}
      >
        {localName(place, locale)}
        <span lang={otherLocale} className="block font-sans text-base text-muted">
          {localName(place, otherLocale)}
        </span>
      </h2>
    </>
  );
}
