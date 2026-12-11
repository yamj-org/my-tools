/**
 * The site's arc mark, drawn in the current text colour.
 * @param props An optional class name.
 * @returns The mark.
 */
export const BrandMark = (props: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={props.className} fill="currentColor" aria-hidden>
    <path d="M2.5 21.5V12a9.5 9.5 0 0 1 19 0v9.5h-6V12a3.5 3.5 0 0 0-7 0v9.5z" />
  </svg>
);
