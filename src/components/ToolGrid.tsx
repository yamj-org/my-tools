import { useToolLabels } from '@/hooks/useToolLabels';
import { Link } from '@/libs/I18nNavigation';
import { getToolPath, TOOLS } from '@/utils/ToolRegistry';

export const ToolGrid = () => {
  const labels = useToolLabels();

  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {TOOLS.map((tool) => {
        const Icon = tool.icon;

        return (
          <li key={tool.id}>
            <Link
              href={getToolPath(tool.slug)}
              className="group flex h-full flex-col gap-3 rounded-xl border border-zinc-200 p-5 transition hover:border-blue-400 hover:shadow-sm dark:border-zinc-800 dark:hover:border-blue-500"
            >
              <span className="flex size-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="font-semibold text-zinc-900 group-hover:text-blue-700 dark:text-zinc-50 dark:group-hover:text-blue-300">
                {labels[tool.id].name}
              </span>
              <span className="text-sm text-zinc-600 dark:text-zinc-400">
                {labels[tool.id].description}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
};
