const VARIANT_CLASSES = {
  primary:
    'bg-blue-600 text-white hover:bg-blue-700 disabled:bg-zinc-300 disabled:text-zinc-600 dark:bg-blue-300 dark:text-zinc-950 dark:hover:bg-blue-200 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-400',
  secondary:
    'border border-zinc-300 bg-white text-zinc-800 hover:border-zinc-400 hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-600 dark:hover:bg-zinc-800',
};

export const Button = (props: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: keyof typeof VARIANT_CLASSES;
  type?: 'button' | 'submit';
  disabled?: boolean;
  title?: string;
}) => (
  <button
    type={props.type === 'submit' ? 'submit' : 'button'}
    onClick={props.onClick}
    disabled={props.disabled}
    title={props.title}
    className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition hover:-translate-y-px active:translate-y-0 active:scale-[0.98] disabled:translate-y-0 disabled:scale-100 disabled:cursor-not-allowed motion-reduce:transform-none ${VARIANT_CLASSES[props.variant ?? 'secondary']}`}
  >
    {props.children}
  </button>
);
