import { Wrench } from 'lucide-react';
import { useTranslations } from 'next-intl';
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
      <header className="sticky top-0 z-20 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4">
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold text-zinc-900 dark:text-zinc-50"
          >
            <Wrench className="size-5 text-blue-600" aria-hidden />
            {AppConfig.name}
          </Link>
          <div className="flex items-center gap-3">{props.headerActions}</div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 md:flex-row">
        <nav aria-label={t('main_navigation_label')} className="md:w-56 md:shrink-0">
          {props.nav}
        </nav>

        <main className="min-w-0 flex-1">{props.children}</main>
      </div>

      <footer className="border-t border-zinc-200 py-6 text-center text-sm text-zinc-500 dark:border-zinc-800">
        {t.rich('footer_text', {
          year: new Date().getFullYear(),
          name: AppConfig.name,
          author: () => (
            <a href="https://nextjs-boilerplate.com" className="text-blue-600 hover:underline">
              Next.js Boilerplate
            </a>
          ),
        })}
      </footer>
    </div>
  );
};
