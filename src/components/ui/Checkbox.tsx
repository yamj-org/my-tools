export const Checkbox = (props: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) => (
  <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-zinc-700 has-disabled:cursor-not-allowed has-disabled:opacity-50 dark:text-zinc-300">
    <input
      type="checkbox"
      className="size-4 rounded accent-blue-600 dark:accent-blue-300"
      checked={props.checked}
      disabled={props.disabled}
      onChange={(event) => {
        props.onChange(event.target.checked);
      }}
    />
    {props.label}
  </label>
);
