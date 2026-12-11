export const ToolHeader = (props: { title: string; description: string }) => (
  <div className="mb-8 max-w-3xl">
    <h1 className="text-3xl font-medium tracking-tight text-zinc-950 md:text-4xl dark:text-zinc-50">
      {props.title}
    </h1>
    <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
      {props.description}
    </p>
  </div>
);
