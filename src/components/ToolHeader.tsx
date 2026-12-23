export const ToolHeader = (props: { title: string; description: string }) => (
  <div className="mb-6">
    <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">{props.title}</h1>
    <p className="mt-1 text-zinc-600 dark:text-zinc-400">{props.description}</p>
  </div>
);
