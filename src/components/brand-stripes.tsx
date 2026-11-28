import { cn } from "@/lib/utils";

const STRIPE_COUNT = 13;
const FIRST_STRIPE_TOP = 130;
const STRIPE_HEIGHT = 36;
const STRIPE_SPACING = 70;
const STEP_RISE = 22;
const STEP_WIDTH = 70;
const BACKGROUND_STEP_X = 560;
const MARK_STEP_X = 340;

// Mirrors the logo: each horizontal band rises by a small step partway across.
function stripePath(top: number, stepX: number) {
  const bottom = top + STRIPE_HEIGHT;
  const stepEndX = stepX + STEP_WIDTH;
  const curveX = stepX + STEP_WIDTH / 2;
  return [
    `M -200 ${top}`,
    `H ${stepX}`,
    `C ${curveX} ${top}, ${curveX} ${top - STEP_RISE}, ${stepEndX} ${top - STEP_RISE}`,
    `H 1800`,
    `V ${bottom - STEP_RISE}`,
    `H ${stepEndX}`,
    `C ${curveX} ${bottom - STEP_RISE}, ${curveX} ${bottom}, ${stepX} ${bottom}`,
    `H -200 Z`,
  ].join(" ");
}

type BrandStripesProps = {
  className?: string;
};

export function BrandStripeMark({ className }: BrandStripesProps) {
  return (
    <svg aria-hidden viewBox={`0 0 800 ${STRIPE_HEIGHT + STEP_RISE}`} className={cn("h-auto w-20", className)}>
      <path d={stripePath(STEP_RISE, MARK_STEP_X)} fill="#2764af" />
    </svg>
  );
}

type BrandStripesBackgroundProps = BrandStripesProps & {
  hasEntrance?: boolean;
};

export function BrandStripes({ className, hasEntrance = true }: BrandStripesBackgroundProps) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMinYMid slice"
      className={cn("pointer-events-none", className)}
    >
      {Array.from({ length: STRIPE_COUNT }, (_, stripeIndex) => (
        <g
          key={stripeIndex}
          className={cn(
            hasEntrance &&
              "animate-in fade-in slide-in-from-left-[30%] fill-mode-both duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] [transform-box:fill-box] motion-reduce:animate-none",
          )}
          style={hasEntrance ? { animationDelay: `${stripeIndex * 60}ms` } : undefined}
        >
          <path
            d={stripePath(FIRST_STRIPE_TOP + stripeIndex * STRIPE_SPACING, BACKGROUND_STEP_X)}
            fill="#2764af"
            className="animate-stripe-drift motion-reduce:animate-none"
            // Negative, staggered delays start every band mid-cycle so the steps form a slow wave.
            style={{ animationDelay: `${stripeIndex * -0.7}s` }}
          />
        </g>
      ))}
    </svg>
  );
}
