export const SegmentedControl = <T extends string>(props: {
  label: string;
  name: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}) => (
  <fieldset className="flex flex-wrap items-center gap-2">
    <legend className="float-left mr-1 text-sm text-zinc-600 dark:text-zinc-400">
      {props.label}
    </legend>
    <div className="inline-flex rounded-lg border border-zinc-300 bg-zinc-100 p-0.5 dark:border-zinc-700 dark:bg-zinc-900">
      {props.options.map((option) => (
        <label
          key={option.value}
          className="cursor-pointer rounded-md px-3 py-1.5 text-sm text-zinc-600 transition-colors hover:text-zinc-950 has-checked:bg-white has-checked:font-medium has-checked:text-zinc-950 has-checked:shadow-sm has-focus-visible:ring-2 has-focus-visible:ring-blue-500 dark:text-zinc-400 dark:hover:text-zinc-50 dark:has-checked:bg-zinc-800 dark:has-checked:text-zinc-50 dark:has-focus-visible:ring-blue-300"
        >
          <input
            type="radio"
            className="sr-only"
            name={props.name}
            value={option.value}
            checked={props.value === option.value}
            onChange={() => {
              props.onChange(option.value);
            }}
          />
          {option.label}
        </label>
      ))}
    </div>
  </fieldset>
);
