/**
 * The site's ink-wash cat mark, drawn in the current text colour.
 * @param props An optional class name.
 * @returns The mark.
 */
export const BrandMark = (props: { className?: string }) => (
  <span
    className={`inline-block shrink-0 bg-current [mask:url(/brand/cat-mark.png)_center/contain_no-repeat] ${props.className ?? ''}`}
    aria-hidden
  />
);
