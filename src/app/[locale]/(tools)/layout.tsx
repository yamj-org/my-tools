import { setRequestLocale } from 'next-intl/server';
import { LocaleSwitcher } from '@/components/LocaleSwitcher';
import { ToolNav } from '@/components/ToolNav';
import { ToolsTemplate } from '@/templates/ToolsTemplate';

export default async function Layout(props: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await props.params;
  setRequestLocale(locale);

  return (
    <ToolsTemplate nav={<ToolNav />} headerActions={<LocaleSwitcher />}>
      {props.children}
    </ToolsTemplate>
  );
}
