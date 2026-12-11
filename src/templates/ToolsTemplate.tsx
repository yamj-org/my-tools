import { useTranslations } from 'next-intl';
import { BrandMark } from '@/components/BrandMark';
import { Link } from '@/libs/I18nNavigation';
import { AppConfig } from '@/utils/AppConfig';

export const ToolsTemplate = (props: {
  nav: React.ReactNode;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}) => {
  const t = useTranslations('ToolsTemplate');

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-lg font-medium tracking-tight text-zinc-950 dark:text-zinc-50"
          >
            <BrandMark className="size-6 text-blue-600 dark:text-blue-300" />
            {AppConfig.name}
          </Link>
          <div className="flex items-center gap-3">{props.headerActions}</div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 md:flex-row md:gap-10 md:px-6 md:py-10">
        <nav aria-label={t('main_navigation_label')} className="md:w-60 md:shrink-0">
          {props.nav}
        </nav>

        <main className="min-w-0 flex-1">{props.children}</main>
      </div>

      <footer className="border-t border-zinc-200 dark:border-zinc-800">
        <p className="mx-auto max-w-7xl px-4 py-6 text-sm text-zinc-500 md:px-6">
          {t.rich('footer_text', {
            year: new Date().getFullYear(),
            name: AppConfig.name,
            author: () => (
              <a
                href="https://github.com/nguyenduc2710"
                className="text-zinc-800 underline decoration-zinc-300 underline-offset-4 transition-colors hover:decoration-current dark:text-zinc-100 dark:decoration-zinc-600"
              >
                Nguyen Duc
              </a>
            ),
          })}
        </p>
      </footer>
    </div>
  );
};
