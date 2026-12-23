// BWEZE's logo: the symbol and the lowercase letters "bweze" in one
// ink (currentColor, so it follows light and dark), nothing behind them. The
// same paths as the files at https://bweze.com/brand/.

const SYMBOL =
  'M59.29 34.92L206.21 119.75A10 10 0 0 0 219.36 116.87A40 40 0 0 1 263.71 101.75A5 5 0 0 1 265.78 110.07L89.78 286.07A5 5 0 0 1 82.71 278.99L96.85 264.85A120 120 0 0 0 117.93 123.63A280 280 0 0 0 53.52 43.04A5 5 0 0 1 59.29 34.92Z';
const LETTERS =
  'M357 12Q301 12 259.0 -12.0Q217 -36 195 -79L192 0H70V-710H198V-458Q219 -494 260.5 -520.0Q302 -546 357 -546Q426 -546 476.5 -511.5Q527 -477 554.5 -414.5Q582 -352 582 -267Q582 -182 554.5 -119.5Q527 -57 476.5 -22.5Q426 12 357 12ZM328 -92Q383 -92 416.0 -138.5Q449 -185 449 -267Q449 -350 416.5 -396.0Q384 -442 329 -442Q267 -442 232.5 -396.0Q198 -350 198 -267Q198 -185 232.5 -138.5Q267 -92 328 -92ZM755.0 0 594.0 -534H725.0L829.0 -145L936.0 -534H1048.0L1156.0 -145L1260.0 -534H1391.0L1230.0 0H1098.0L992.0 -358L887.0 0ZM1665.0 12Q1585.0 12 1526.0 -22.5Q1467.0 -57 1435.0 -120.0Q1403.0 -183 1403.0 -267Q1403.0 -351 1435.0 -414.0Q1467.0 -477 1525.5 -511.5Q1584.0 -546 1662.0 -546Q1738.0 -546 1795.0 -512.0Q1852.0 -478 1883.5 -414.0Q1915.0 -350 1915.0 -260V-231H1536.0Q1539.0 -161 1574.0 -125.5Q1609.0 -90 1666.0 -90Q1753.0 -90 1777.0 -164L1908.0 -156Q1886.0 -78 1821.5 -33.0Q1757.0 12 1665.0 12ZM1536.0 -317H1783.0Q1778.0 -382 1745.5 -413.5Q1713.0 -445 1662.0 -445Q1610.0 -445 1577.0 -412.0Q1544.0 -379 1536.0 -317ZM1962.0 0V-106L2271.0 -435H1974.0V-534H2422.0V-428L2110.0 -99H2429.0V0ZM2730.0 12Q2650.0 12 2591.0 -22.5Q2532.0 -57 2500.0 -120.0Q2468.0 -183 2468.0 -267Q2468.0 -351 2500.0 -414.0Q2532.0 -477 2590.5 -511.5Q2649.0 -546 2727.0 -546Q2803.0 -546 2860.0 -512.0Q2917.0 -478 2948.5 -414.0Q2980.0 -350 2980.0 -260V-231H2601.0Q2604.0 -161 2639.0 -125.5Q2674.0 -90 2731.0 -90Q2818.0 -90 2842.0 -164L2973.0 -156Q2951.0 -78 2886.5 -33.0Q2822.0 12 2730.0 12ZM2601.0 -317H2848.0Q2843.0 -382 2810.5 -413.5Q2778.0 -445 2727.0 -445Q2675.0 -445 2642.0 -412.0Q2609.0 -379 2601.0 -317Z';

/** The wordmark's box is 4040.18 × 988.32; the symbol alone is 850.32 × 1000. */
const BOX = { wordmark: { w: 4040.18, h: 988.32 }, mark: { w: 850.32, h: 1000 } };

export function Logo({
  variant = 'wordmark',
  height = 20,
  className,
}: {
  variant?: 'wordmark' | 'mark';
  height?: number;
  className?: string;
}) {
  const box = BOX[variant];
  const width = Math.round(((height * box.w) / box.h) * 10) / 10;
  const symbolAt =
    variant === 'wordmark' ? 'translate(-201.78 -133.22) scale(3.9)' : 'translate(-204.58 -135.07) scale(3.95)';
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${box.w} ${box.h}`}
      width={width}
      height={height}
      className={className}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path transform={symbolAt} d={SYMBOL} />
      {variant === 'wordmark' && <path transform="translate(1060.18 976.32)" d={LETTERS} />}
    </svg>
  );
}

// Lockup geometry, in wordmark viewBox units, as in the brand kit. The letters' baseline is at 976.32 and their flat x-height is 534, so the
// lowercase body is centred 71.8% down the box, not 50%: centring the label on
// the logo's box (flexbox) puts it too high. Geist Mono caps are 0.710 em tall
// and advance 0.600 em; labels track +0.06 em.
const BASELINE = 976.32;
const X_HEIGHT = 534;
const BODY_MID = BASELINE - X_HEIGHT / 2;
const MONO_CAP = 0.71;
const MONO_ADVANCE = 0.6;
const MONO_TRACK = 0.06;

/**
 * The brand's `bweze | PRODUCT` lockup as one SVG: the rule spans the letters'
 * x-height band and the label's caps are centred on it, the optical centre of
 * "bweze". capRatio is the label's cap height over the x-height (the kit's 0.8;
 * 0.88 keeps DOCS at 12px beside an 18px wordmark).
 */
export function Lockup({
  product,
  height = 18,
  capRatio = 0.88,
  className,
}: {
  product: string;
  height?: number;
  capRatio?: number;
  className?: string;
}) {
  const { w: W, h: H } = BOX.wordmark;
  const size = (X_HEIGHT * capRatio) / MONO_CAP;
  const gap = X_HEIGHT * 0.5;
  const label = product.toUpperCase();
  const textW = label.length * (MONO_ADVANCE + MONO_TRACK) * size - MONO_TRACK * size;
  const vw = W + gap * 2 + textW;
  const ruleX = W + gap;
  const baseline = BODY_MID + (MONO_CAP / 2) * size;
  const width = Math.round(((height * vw) / H) * 10) / 10;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${vw.toFixed(2)} ${H}`}
      width={width}
      height={height}
      className={className}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path transform="translate(-201.78 -133.22) scale(3.9)" d={SYMBOL} />
      <path transform="translate(1060.18 976.32)" d={LETTERS} />
      <line
        className="bw-lockup-rule"
        x1={ruleX.toFixed(2)}
        y1={(BASELINE - X_HEIGHT).toFixed(2)}
        x2={ruleX.toFixed(2)}
        y2={BASELINE}
        stroke="currentColor"
        strokeWidth={1.25}
        vectorEffect="non-scaling-stroke"
      />
      <text
        className="bw-lockup-product"
        x={(ruleX + gap).toFixed(2)}
        y={baseline.toFixed(2)}
        fontSize={size.toFixed(2)}
        letterSpacing={`${MONO_TRACK}em`}
      >
        {label}
      </text>
    </svg>
  );
}

/** The header's title: the wordmark, a faint rule, and DOCS in mono caps. */
export function DocsLockup() {
  return (
    <span className="bw-lockup">
      <Lockup product="Docs" />
      <span className="sr-only">BWEZE Docs</span>
    </span>
  );
}
