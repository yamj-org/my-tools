const VARIANT_CLASSES = {
  primary:
    'bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300 dark:disabled:bg-blue-900',
  secondary:
    'border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800',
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
    className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none disabled:cursor-not-allowed ${VARIANT_CLASSES[props.variant ?? 'secondary']}`}
  >
    {props.children}
  </button>
);
