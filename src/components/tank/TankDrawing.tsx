import { business } from "@/config/business";
import { fill } from "@/lib/template";

/**
 * Drawing units. The ground line is at GROUND; the tank sits below it. The
 * ground runs from LEFT to RIGHT, past the drawing, so wide screens have no edge.
 */
const W = 1600;
const H = 430;
const LEFT = -900;
const RIGHT = 2500;
const GROUND = 118;
const TANK = { left: 590, right: 1010, top: 172, bottom: 392, wall: 11, divider: 852 };
const WATERLINE = 214;
/** Units to inches, taking the water as 48 inches deep. */
const INCHES = 48 / 166;

const inner = {
  left: TANK.left + TANK.wall,
  right: TANK.right - TANK.wall,
  bottom: TANK.bottom - TANK.wall,
};

const sludgeAt = (level: number) => 12 + level * 96;
/** A third of the water depth: the usual point to pump. */
const LIMIT = inner.bottom - 16 / INCHES;

/** Fixed pseudo-random numbers, so the server and browser draw the same stones. */
function sequence(seed: number) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}
const next = sequence(977);
const stones = Array.from({ length: 90 }, () => ({
  x: LEFT + next() * (RIGHT - LEFT),
  y: 312 + next() * 108,
  rx: 6 + next() * 18,
  ry: 3 + next() * 7,
})).filter((stone) => stone.x < TANK.left - 90 || stone.x > TANK.right + 40);

/**
 * The buried tank as a line drawing. It sits under the photo, so the part above
 * the ground line is see-through. `level` runs from 0 (just pumped) to 1;
 * `backingUp` fills the pipe from the house.
 */
export function TankDrawing({ level, backingUp, label }: { level: number; backingUp: boolean; label: string }) {
  const { parts } = business.hero;
  const top = backingUp ? WATERLINE - 24 : WATERLINE;
  const sludge = sludgeAt(level);
  const sludgeTop = inner.bottom - sludge;
  const scum = 6 + level * 34;
  const sludgeSecond = 8 + level * 44;
  const overLimit = sludgeTop < LIMIT;
  const middle = (inner.left + TANK.divider) / 2;
  const waterTop = top + scum;
  const waterBottom = overLimit ? sludgeTop : LIMIT - 24;
  const pipe = `M470 ${GROUND}V178Q470 206 498 206H${TANK.left + 24}`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={label}
      className="absolute top-0 left-1/2 aspect-[160/43] h-full max-w-none -translate-x-1/2 overflow-visible"
    >
      {/* Soil layers and stones, kept faint. */}
      <g fill="none" strokeWidth="1.5" className="stroke-paper/15">
        <path d={`M${LEFT} 160H0C180 178 330 150 470 160S640 178 1040 166 1380 178 1600 160H${RIGHT}`} />
        <path d={`M${LEFT} 302H0C180 284 330 318 520 304S900 294 1080 310 1430 288 1600 306H${RIGHT}`} />
        {stones.map((stone, index) => (
          <ellipse key={index} cx={stone.x} cy={stone.y} rx={stone.rx} ry={stone.ry} />
        ))}
      </g>

      {/* House, with the lights on. */}
      <g strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" className="stroke-paper">
        <path d={`M330 ${GROUND}V62M542 62V${GROUND}M314 70L436 14L558 70`} fill="none" />
        <path d={`M366 ${GROUND}V74H402V${GROUND}`} fill="none" />
        <path d="M436 74H504V100H436ZM470 74V100" className="fill-lamp" />
      </g>

      {/* Pipe from the house. */}
      <path d={pipe} fill="none" strokeWidth="25" className="stroke-paper" />
      <path d={pipe} fill="none" strokeWidth="19" className="stroke-deep" />
      <path d={pipe} fill="none" strokeWidth="11" className={backingUp ? "stroke-ember" : "stroke-water/60"} />

      {/* Drain field: a pipe in gravel, letting clear water out. */}
      <g fill="none" strokeWidth="3" className="stroke-paper">
        <path d={`M${TANK.right} 212H1552V232H${TANK.right}`} />
        <path d="M1096 232H1542" strokeWidth="6" strokeDasharray="6 22" className="stroke-deep" />
        <rect x="1078" y="198" width="500" height="72" rx="10" strokeWidth="2" strokeDasharray="8 8" className="stroke-paper/50" />
      </g>
      <path
        d="M1124 284v22M1194 284v22M1264 284v22M1334 284v22M1404 284v22M1474 284v22M1544 284v22"
        strokeWidth="4"
        strokeLinecap="round"
        className="stroke-water/70"
      />

      {/* What is in the tank. */}
      <rect x={TANK.left} y={TANK.top} width={TANK.right - TANK.left} height={TANK.bottom - TANK.top} rx="8" className="fill-deep" />
      <rect x={inner.left} width={inner.right - inner.left} y={top} height={inner.bottom - top} className="tank-level fill-water/45" />
      <rect x={inner.left} width={TANK.divider - inner.left} y={top} height={scum} className="tank-level fill-lamp/45" />
      <rect x={TANK.divider} width={inner.right - TANK.divider} y={top} height={scum * 0.4} className="tank-level fill-lamp/45" />
      <rect
        x={inner.left}
        width={TANK.divider - inner.left}
        y={sludgeTop}
        height={sludge}
        className={overLimit ? "tank-level fill-alarm" : "tank-level fill-sludge"}
      />
      <rect x={TANK.divider} width={inner.right - TANK.divider} y={inner.bottom - sludgeSecond} height={sludgeSecond} className="tank-level fill-sludge" />

      {/* Walls, tees and lids. */}
      <g fill="none" strokeWidth="3" strokeLinejoin="round" className="stroke-paper">
        <rect x={TANK.left} y={TANK.top} width={TANK.right - TANK.left} height={TANK.bottom - TANK.top} rx="8" />
        <rect x={inner.left} y={TANK.top + TANK.wall} width={inner.right - inner.left} height={inner.bottom - TANK.top - TANK.wall} />
        <path d={`M${TANK.divider - 5} ${TANK.top + TANK.wall}V276H${TANK.divider + 5}V${TANK.top + TANK.wall}M${TANK.divider - 5} ${inner.bottom}V306H${TANK.divider + 5}V${inner.bottom}`} className="fill-deep" />
        <path d={`M${inner.left} 200H620V190H632V258H620V212H${inner.left}`} className="fill-deep" />
        <path d={`M${inner.right} 216H982V200H970V286H982V228H${inner.right}`} className="fill-deep" />
        {[690, 930].map((x) => (
          <g key={x} className="fill-deep">
            <path d={`M${x - 26} ${TANK.top}V${GROUND}H${x + 26}V${TANK.top}`} />
            <rect x={x - 34} y={GROUND - 10} width="68" height="12" rx="4" />
          </g>
        ))}
      </g>
      <path d={`M${LEFT} ${GROUND}H${RIGHT}`} strokeWidth="3" className="stroke-paper" />

      {/* The line to pump by, and how deep the sludge is now. */}
      <path d={`M${inner.left} ${LIMIT}H${TANK.divider - 6}`} strokeWidth="3" strokeDasharray="9 7" className="stroke-lamp" />
      <g strokeWidth="2.5" className="stroke-paper">
        <rect x={TANK.left - 24} width="2.5" y={sludgeTop} height={sludge} className="tank-level fill-paper stroke-none" />
        <rect x={TANK.left - 31} width="17" y={sludgeTop} height="2.5" className="tank-level fill-paper stroke-none" />
        <path d={`M${TANK.left - 31} ${inner.bottom}h17`} />
      </g>

      <g className="fill-paper text-[21px] font-medium" aria-hidden="true">
        <text x={TANK.left - 38} y={inner.bottom - 2} textAnchor="end">
          {fill(parts.depth, { inches: Math.round(sludge * INCHES) })}
        </text>
        {overLimit ? null : (
          <text x={middle} y={LIMIT - 10} textAnchor="middle" className="fill-lamp">
            {parts.limit}
          </text>
        )}
        {scum > 28 ? <text x={middle} y={top + scum / 2 + 7} textAnchor="middle">{parts.scum}</text> : null}
        {waterBottom - waterTop > 26 ? (
          <text x={middle} y={(waterTop + waterBottom) / 2 + 7} textAnchor="middle">{parts.water}</text>
        ) : null}
        {sludge > 30 ? <text x={middle} y={(Math.max(sludgeTop, LIMIT) + inner.bottom) / 2 + 8} textAnchor="middle">{parts.sludge}</text> : null}
        <text x="1096" y="258" className="hidden lg:inline">{parts.field}</text>
        <text x="1097" y="169" textAnchor="end" className="lg:hidden">{parts.field}</text>
      </g>
    </svg>
  );
}
