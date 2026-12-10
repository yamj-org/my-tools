const SIZE = 400;
const CENTER = SIZE / 2;
const RADIUS = CENTER - 4;
const MAX_LABEL_LENGTH = 18;

const COLORS = [
  '#2563eb',
  '#16a34a',
  '#f59e0b',
  '#dc2626',
  '#7c3aed',
  '#0891b2',
  '#db2777',
  '#65a30d',
];

const pointAt = (degrees: number, radius: number) => {
  const radians = (degrees * Math.PI) / 180;

  return `${CENTER + radius * Math.sin(radians)} ${CENTER - radius * Math.cos(radians)}`;
};

const getColor = (index: number, count: number) => {
  // Avoid two neighbours with the same colour where the circle closes.
  const isLastNextToFirst = index === count - 1 && count % COLORS.length === 1;

  return COLORS[(isLastNextToFirst ? index + 1 : index) % COLORS.length];
};

const truncate = (label: string) =>
  label.length > MAX_LABEL_LENGTH ? `${label.slice(0, MAX_LABEL_LENGTH - 1)}…` : label;

export const WheelSvg = (props: {
  entries: string[];
  rotation: number;
  spinning: boolean;
  durationMs: number;
  onSpinEnd: () => void;
}) => {
  const count = props.entries.length;
  const size = 360 / count;
  const fontSize = Math.max(7, Math.min(18, 320 / count));

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE + 20}`}
      className="w-full max-w-[min(100%,32rem)]"
      aria-hidden
    >
      <g transform="translate(0 20)">
        <g
          style={{
            transform: `rotate(${props.rotation}deg)`,
            transformOrigin: `${CENTER}px ${CENTER}px`,
            transition: props.spinning
              ? `transform ${props.durationMs}ms cubic-bezier(0.12, 0.7, 0.1, 1)`
              : 'none',
          }}
          onTransitionEnd={props.onSpinEnd}
        >
          <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="#e4e4e7" />
          {props.entries.map((entry, index) => {
            const start = index * size;
            const middle = start + size / 2;

            return (
              // Entries may repeat, so the index is part of the key.
              <g key={`${index}-${entry}`}>
                {count > 1 && (
                  <path
                    d={`M ${CENTER} ${CENTER} L ${pointAt(start, RADIUS)} A ${RADIUS} ${RADIUS} 0 ${size > 180 ? 1 : 0} 1 ${pointAt(start + size, RADIUS)} Z`}
                    fill={getColor(index, count)}
                    stroke="white"
                    strokeWidth={count > 60 ? 0.5 : 1.5}
                  />
                )}
                <text
                  x={CENTER + RADIUS - 14}
                  y={CENTER}
                  transform={`rotate(${middle - 90} ${CENTER} ${CENTER})`}
                  textAnchor="end"
                  dominantBaseline="middle"
                  fill="white"
                  fontSize={fontSize}
                  fontWeight={600}
                >
                  {truncate(entry)}
                </text>
              </g>
            );
          })}
        </g>
        <circle cx={CENTER} cy={CENTER} r={18} fill="white" stroke="#18181b" strokeWidth={3} />
      </g>
      <path
        d={`M ${CENTER - 14} 4 L ${CENTER + 14} 4 L ${CENTER} 34 Z`}
        fill="#18181b"
        stroke="white"
        strokeWidth={2}
      />
    </svg>
  );
};
