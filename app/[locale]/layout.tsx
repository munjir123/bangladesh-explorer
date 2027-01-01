import type { Metadata, Viewport } from 'next';
import { Hind_Siliguri, Tiro_Bangla } from 'next/font/google';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ThemeProvider } from 'next-themes';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { OfflineNotice } from '@/components/offline/OfflineNotice';
import { ServiceWorker } from '@/components/offline/ServiceWorker';
import { routing } from '@/i18n/routing';
import { BASE_PATH, SITE_URL } from '@/lib/site';
import '../globals.css';

const sans = Hind_Siliguri({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
});
const display = Tiro_Bangla({
  subsets: ['bengali', 'latin'],
  weight: '400',
  variable: '--font-display',
});

type Props = { children: React.ReactNode; params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/** Colours the browser bar like the header. */
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#142621' },
  ],
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'Site' });
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t('name'), template: `%s | ${t('name')}` },
    description: t('description'),
    manifest: `${BASE_PATH}/${locale}/manifest.webmanifest`,
    openGraph: {
      siteName: t('name'),
      locale: locale === 'bn' ? 'bn_BD' : 'en_US',
      type: 'website',
    },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations('Nav');

  return (
    // next-themes sets the class before hydration, hence suppressHydrationWarning.
    <html lang={locale} className={`${sans.variable} ${display.variable}`} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col bg-paper font-sans text-ink antialiased">
        <ThemeProvider attribute="class" disableTransitionOnChange>
          <NextIntlClientProvider>
            <a
              href="#content"
              className="sr-only z-[2000] bg-surface px-4 py-2 focus:not-sr-only focus:absolute"
            >
              {t('skip')}
            </a>
            <Header />
            <OfflineNotice />
            <main id="content" className="flex-1">
              {children}
            </main>
            <Footer />
            <ServiceWorker />
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
