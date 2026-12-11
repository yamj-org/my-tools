import { createQrMatrix } from '@/libs/tools/QrSvg';

/**
 * The kit's drawn arrow, the last child of a primary button.
 * @returns The arrow glyph.
 */
export const ButtonArrow = () => (
  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden>
    <path className="m-arrow__stem" d="M1 6h8" />
    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
);

/** The author's link, the one payload the hub's QR codes encode. */
export const QR_LINK = 'https://github.com/nguyenduc2710';

/**
 * Draws a real, scannable QR code as one SVG path.
 * @param props The text to encode and an optional class name.
 * @returns The QR code on a white square.
 */
export const QrDrawing = (props: { payload: string; className?: string }) => {
  const matrix = createQrMatrix(props.payload, 'M');
  const margin = 2;
  const size = matrix.size + margin * 2;
  let path = '';

  for (let row = 0; row < matrix.size; row += 1) {
    for (let col = 0; col < matrix.size; col += 1) {
      if (matrix.data[row * matrix.size + col]) {
        path += `M${col + margin} ${row + margin}h1v1h-1z`;
      }
    }
  }

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className={props.className}
      shapeRendering="crispEdges"
      aria-hidden
    >
      <rect width={size} height={size} fill="#ffffff" />
      <path d={path} fill="#0f1f10" />
    </svg>
  );
};

const WHEEL_TONES = ['#c6f19d', '#2b5a1a', '#a3d374', '#1d3a1e', '#d6f5b6', '#4f8a2b'];

// A point on a circle of the wheel's 100-unit box, the angle measured clockwise from the top.
const wheelPoint = (angle: number, radius: number) => ({
  x: (50 + radius * Math.sin(angle)).toFixed(2),
  y: (50 - radius * Math.cos(angle)).toFixed(2),
});

/**
 * Draws a still wheel of names, the first segment under the pointer.
 * @param props The names on the wheel and an optional class name.
 * @returns The wheel with its pointer.
 */
export const WheelDrawing = (props: { names: readonly string[]; className?: string }) => {
  const step = (Math.PI * 2) / props.names.length;

  return (
    <svg viewBox="0 0 100 100" className={props.className} aria-hidden>
      {props.names.map((name, index) => {
        const start = wheelPoint(index * step - step / 2, 46);
        const end = wheelPoint(index * step + step / 2, 46);
        const label = wheelPoint(index * step, 30);

        return (
          <g key={name}>
            <path
              d={`M50 50L${start.x} ${start.y}A46 46 0 0 1 ${end.x} ${end.y}Z`}
              fill={WHEEL_TONES[index % WHEEL_TONES.length]}
            />
            <text
              x={label.x}
              y={label.y}
              fontSize="7"
              textAnchor="middle"
              dominantBaseline="central"
              fill={index % 2 === 1 ? '#ffffff' : '#0f1f10'}
            >
              {name}
            </text>
          </g>
        );
      })}
      <circle cx="50" cy="50" r="7" fill="#0f1f10" stroke="#ffffff" strokeWidth="1.5" />
      <path d="M50 1.5l4 7h-8z" fill="#ffffff" />
    </svg>
  );
};
