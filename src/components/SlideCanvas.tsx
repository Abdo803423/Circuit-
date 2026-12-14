import React, { useEffect, useRef, useState } from 'react';
import { PROJECT_IMAGES, SLIDE_CONTENT, SLIDE_LIST } from '../data/slidesData';

interface SlideCanvasProps {
  slideNumber: number; // 1..10
  onNavigateSlide?: (slideNumber: number) => void;
  interactive?: boolean;
  className?: string;
}

const NETWORK_NODES = [
  { x: 64, y: 112 },
  { x: 188, y: 58 },
  { x: 315, y: 146 },
  { x: 472, y: 84 },
  { x: 632, y: 155 },
  { x: 785, y: 74 },
  { x: 960, y: 142 },
  { x: 1142, y: 82 },
  { x: 1228, y: 185 },
  { x: 98, y: 295 },
  { x: 245, y: 242 },
  { x: 408, y: 312 },
  { x: 584, y: 256 },
  { x: 742, y: 318 },
  { x: 904, y: 244 },
  { x: 1085, y: 310 },
  { x: 1215, y: 375 },
  { x: 78, y: 492 },
  { x: 230, y: 446 },
  { x: 374, y: 525 },
  { x: 545, y: 465 },
  { x: 716, y: 536 },
  { x: 874, y: 462 },
  { x: 1034, y: 532 },
  { x: 1192, y: 505 },
  { x: 148, y: 642 },
  { x: 328, y: 635 },
  { x: 515, y: 654 },
  { x: 695, y: 630 },
  { x: 882, y: 652 },
  { x: 1068, y: 635 },
];

const NETWORK_EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
  [0, 9], [1, 10], [2, 10], [2, 11], [3, 12], [4, 12], [4, 13], [5, 14], [6, 14], [6, 15], [7, 15], [8, 16],
  [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16],
  [9, 17], [10, 18], [11, 18], [11, 19], [12, 20], [13, 20], [13, 21], [14, 22], [15, 22], [15, 23], [16, 24],
  [17, 18], [18, 19], [19, 20], [20, 21], [21, 22], [22, 23], [23, 24],
  [17, 25], [18, 25], [19, 26], [20, 27], [21, 28], [22, 29], [23, 30], [24, 30],
  [25, 26], [26, 27], [27, 28], [28, 29], [29, 30],
];

const NAV_SECTIONS: { label: 'Overview' | 'Theory' | 'Hardware' | 'Results'; slideId: number }[] = [
  { label: 'Overview', slideId: 1 },
  { label: 'Theory', slideId: 3 },
  { label: 'Hardware', slideId: 4 },
  { label: 'Results', slideId: 9 },
];

export const SlideCanvas: React.FC<SlideCanvasProps> = ({
  slideNumber,
  onNavigateSlide,
  interactive = true,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [activeComponentPin, setActiveComponentPin] = useState<number | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateScale = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0) {
        setScale(rect.width / 1280);
      }
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const meta = SLIDE_LIST[slideNumber - 1] ?? SLIDE_LIST[0];

  return (
    <div
      ref={containerRef}
      className={`relative w-full aspect-video overflow-hidden select-none bg-[#040917] ${className}`}
    >
      <div
        style={{
          width: 1280,
          height: 720,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
        className="relative overflow-hidden bg-gradient-to-br from-[#040917] via-[#07122B] to-[#041428] text-slate-100"
      >
        {/* Ambient cyan radial glows */}
        <div
          className="pointer-events-none absolute -bottom-32 -right-24 h-[560px] w-[560px] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(0,229,255,0.22) 0%, rgba(6,148,162,0.08) 45%, transparent 72%)',
          }}
        />
        <div
          className="pointer-events-none absolute -top-28 left-12 h-[420px] w-[420px] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(14,165,233,0.14) 0%, transparent 70%)',
          }}
        />

        {/* Subtle micro-grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(0,229,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,229,255,0.08) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
        />

        {/* Connected digital network mesh SVG */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 1280 720"
          fill="none"
        >
          {NETWORK_EDGES.map(([a, b], idx) => (
            <line
              key={idx}
              x1={NETWORK_NODES[a].x}
              y1={NETWORK_NODES[a].y}
              x2={NETWORK_NODES[b].x}
              y2={NETWORK_NODES[b].y}
              stroke="#22D3EE"
              strokeOpacity="0.14"
              strokeWidth="1"
            />
          ))}
          {NETWORK_NODES.map((node, idx) => (
            <g key={idx}>
              {idx % 3 === 0 && (
                <circle cx={node.x} cy={node.y} r="7" fill="#00E5FF" fillOpacity="0.14" />
              )}
              <circle
                cx={node.x}
                cy={node.y}
                r={idx % 3 === 0 ? '2.5' : '1.7'}
                fill="#67E8F9"
                fillOpacity={idx % 3 === 0 ? '0.68' : '0.35'}
              />
            </g>
          ))}
        </svg>

        {/* Reference-accurate Top Header inside Slide */}
        <div className="relative z-20 flex h-[62px] items-center justify-between px-[54px] pt-2">
          <div className="flex items-center gap-3">
            <span className="font-display text-[15px] font-bold tracking-[0.14em] text-white slide-subhead-glow">
              CIRCUITS II · EEE
            </span>
          </div>

          <div className="flex items-center gap-7 text-[14px]">
            {NAV_SECTIONS.map((sec) => {
              const isActive = meta.navSection === sec.label;
              return (
                <button
                  key={sec.label}
                  type="button"
                  disabled={!interactive || !onNavigateSlide}
                  onClick={() => onNavigateSlide?.(sec.slideId)}
                  className={`relative px-3.5 py-1 font-body font-medium transition-colors ${
                    isActive ? 'text-white font-semibold' : 'text-slate-300/85 hover:text-cyan-200'
                  } ${interactive && onNavigateSlide ? 'cursor-pointer' : 'cursor-default'}`}
                >
                  {isActive && (
                    <span
                      className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[14px] rounded-sm"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(0,229,255,0.65) 0%, rgba(0,229,255,0.18) 50%, rgba(0,229,255,0.65) 100%)',
                      }}
                    />
                  )}
                  <span className="relative z-10">{sec.label}</span>
                </button>
              );
            })}
            <span className="font-mono-tech text-[13px] tracking-widest text-cyan-300/90 pl-2 border-l border-cyan-400/30">
              {String(slideNumber).padStart(2, '0')} / 10
            </span>
          </div>
        </div>

        {/* Slide Body Content Area (x: 54..1226, y: 66..668) */}
        <div className="relative z-20 h-[600px] px-[54px] pt-2 pb-2">
          {slideNumber === 1 && <Slide1Cover />}
          {slideNumber === 2 && <Slide2Idea />}
          {slideNumber === 3 && <Slide3Theory />}
          {slideNumber === 4 && (
            <Slide4Components
              activePin={activeComponentPin}
              setActivePin={interactive ? setActiveComponentPin : undefined}
            />
          )}
          {slideNumber === 5 && <Slide5BlockDiagram />}
          {slideNumber === 6 && <Slide6VoltageStage />}
          {slideNumber === 7 && <Slide7SchematicCurrent />}
          {slideNumber === 8 && <Slide8Assembly />}
          {slideNumber === 9 && <Slide9Software />}
          {slideNumber === 10 && <Slide10Results />}
        </div>

        {/* Reference-accurate Bottom Glowing Cyan Electronic Circuit Brackets */}
        <svg
          className="pointer-events-none absolute bottom-0 left-0 right-0 z-10 h-[44px] w-full"
          viewBox="0 0 1280 44"
          fill="none"
        >
          <defs>
            <filter id="cyan-rail-glow" x="-10%" y="-40%" width="120%" height="180%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {/* Left Circuit Bracket */}
          <g filter="url(#cyan-rail-glow)">
            <path d="M 0 10 L 104 10 L 124 22 L 472 22" stroke="#00E5FF" strokeWidth="2.4" />
            <circle cx="474" cy="22" r="4.5" fill="#00E5FF" />
            <path d="M 0 32 L 96 32 L 116 17 L 430 17" stroke="#00E5FF" strokeWidth="2" />
            <circle cx="432" cy="17" r="4" fill="#00E5FF" />
            {[6, 20, 34, 48, 62, 76, 90].map((x) => (
              <polygon
                key={x}
                points={`${x},27 ${x + 8},14 ${x + 14},14 ${x + 6},27`}
                fill="#00E5FF"
              />
            ))}
          </g>
          {/* Right Circuit Bracket (symmetric) */}
          <g filter="url(#cyan-rail-glow)" transform="translate(1280,0) scale(-1,1)">
            <path d="M 0 10 L 104 10 L 124 22 L 472 22" stroke="#00E5FF" strokeWidth="2.4" />
            <circle cx="474" cy="22" r="4.5" fill="#00E5FF" />
            <path d="M 0 32 L 96 32 L 116 17 L 430 17" stroke="#00E5FF" strokeWidth="2" />
            <circle cx="432" cy="17" r="4" fill="#00E5FF" />
            {[6, 20, 34, 48, 62, 76, 90].map((x) => (
              <polygon
                key={x}
                points={`${x},27 ${x + 8},14 ${x + 14},14 ${x + 6},27`}
                fill="#00E5FF"
              />
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
};

/* ============================================================================
 * SLIDE 1 — COVER (Inspired by Reference Page 1: Dramatic Glow Orb + Giant Type + Project Photo)
 * ========================================================================== */
const Slide1Cover: React.FC = () => {
  const c = SLIDE_CONTENT.slide1;
  return (
    <div className="relative flex h-full w-full items-center justify-between gap-10">
      {/* Subtle Futuristic Energy Orb Behind Left/Center Title */}
      <div
        className="pointer-events-none absolute left-[180px] top-[35px] h-[480px] w-[480px] rounded-full opacity-80"
        style={{
          background:
            'radial-gradient(circle, rgba(0,229,255,0.28) 0%, rgba(2,132,199,0.16) 44%, rgba(3,105,161,0.04) 68%, transparent 74%)',
        }}
      />
      <svg
        className="pointer-events-none absolute left-[220px] top-[72px] h-[400px] w-[400px] opacity-40"
        viewBox="0 0 400 400"
        fill="none"
      >
        <circle cx="200" cy="200" r="172" stroke="#00E5FF" strokeWidth="1.5" strokeDasharray="18 8" />
        <circle cx="200" cy="200" r="144" stroke="#38BDF8" strokeWidth="1" />
        <path d="M 60 200 A 140 140 0 0 1 340 200" stroke="#00E5FF" strokeWidth="2.5" strokeOpacity="0.6" />
      </svg>

      {/* Left Column: Title, Course Subtitle & Team */}
      <div className="relative z-10 flex w-[56%] flex-col justify-center">
        <div className="mb-3 inline-flex w-fit items-center gap-2 border-b border-cyan-400/50 pb-1.5">
          <span className="font-display text-[13px] font-semibold tracking-[0.18em] text-cyan-300">
            {c.course.toUpperCase()}
          </span>
        </div>

        <h1 className="font-display text-[56px] font-black leading-[1.06] tracking-[0.06em] text-white slide-headline-glow">
          {c.titleLine1}
          <br />
          {c.titleLine2}
        </h1>

        <p className="mt-4 max-w-[560px] font-body text-[19px] leading-relaxed text-slate-200">
          {c.subtitle}
        </p>

        <div className="mt-6 slide-panel rounded-md px-5 py-4 max-w-[540px]">
          <div className="font-display text-[13px] font-bold tracking-[0.16em] text-cyan-300 slide-subhead-glow mb-2.5">
            {c.teamHeading}
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-[15px] text-slate-100">
            {c.team.map((member) => (
              <div key={member} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rotate-45 bg-cyan-400 shrink-0" />
                <span>{member}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Prominent Working Prototype Photograph */}
      <div className="relative z-10 flex w-[42%] flex-col items-center justify-center">
        <div className="relative rounded-lg border border-cyan-400/60 bg-[#050d20]/90 p-2.5 shadow-[0_0_32px_rgba(0,229,255,0.22)]">
          <div className="overflow-hidden rounded border border-cyan-500/30">
            <img
              src={PROJECT_IMAGES.prototypeFront}
              alt={c.imageCaption}
              className="h-[360px] w-[470px] object-cover"
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between px-1">
            <span className="font-body text-[14px] italic text-cyan-200/95">{c.imageCaption}</span>
            <span className="font-mono-tech text-[12px] text-cyan-400">16×2 LCD</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * SLIDE 2 — PROJECT IDEA & OBJECTIVES (Inspired by Reference Page 2: Bold Headline + 2-Column Layout)
 * ========================================================================== */
const Slide2Idea: React.FC = () => {
  const c = SLIDE_CONTENT.slide2;
  return (
    <div className="flex h-full flex-col justify-between py-2">
      <div className="border-b border-cyan-400/25 pb-2.5">
        <h2 className="font-display text-[36px] font-extrabold tracking-[0.06em] text-white slide-headline-glow">
          {c.title}
        </h2>
      </div>

      <div className="mt-3 grid flex-1 grid-cols-12 gap-6 items-stretch">
        {/* Left Column */}
        <div className="col-span-7 flex flex-col gap-4">
          <div className="slide-panel rounded-md p-5 flex-1">
            <h3 className="font-display text-[16px] font-bold tracking-[0.12em] text-cyan-300 slide-subhead-glow mb-2.5">
              {c.whatIsTitle}
            </h3>
            <p className="font-body text-[16.5px] leading-[1.58] text-slate-200">{c.whatIsText}</p>
          </div>

          <div className="slide-panel rounded-md p-5">
            <h3 className="font-display text-[16px] font-bold tracking-[0.12em] text-cyan-300 slide-subhead-glow mb-2.5">
              {c.objectivesTitle}
            </h3>
            <ul className="grid grid-cols-1 gap-2 font-body text-[16px] text-slate-100">
              {c.objectives.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 rotate-45 bg-cyan-400 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Column */}
        <div className="col-span-5 flex flex-col gap-4">
          <div className="slide-panel rounded-md p-5 flex-1">
            <h3 className="font-display text-[16px] font-bold tracking-[0.12em] text-cyan-300 slide-subhead-glow mb-3">
              {c.linkTitle}
            </h3>
            <ul className="space-y-2.5 font-body text-[16.5px] text-slate-100">
              {c.linkItems.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 rotate-45 bg-cyan-400 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="slide-panel rounded-md p-5 flex-1 flex flex-col justify-center">
            <h3 className="font-display text-[16px] font-bold tracking-[0.12em] text-cyan-300 slide-subhead-glow mb-2.5">
              {c.whyTitle}
            </h3>
            <p className="font-body text-[16.5px] leading-[1.6] text-slate-200">{c.whyText}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * SLIDE 3 — THEORETICAL BACKGROUND (2x2 Dark Translucent Formula Matrix)
 * ========================================================================== */
const Slide3Theory: React.FC = () => {
  const c = SLIDE_CONTENT.slide3;
  return (
    <div className="flex h-full flex-col justify-between py-2">
      <div className="border-b border-cyan-400/25 pb-2.5">
        <h2 className="font-display text-[34px] font-extrabold tracking-[0.06em] text-white slide-headline-glow">
          {c.title}
        </h2>
      </div>

      <div className="mt-4 grid flex-1 grid-cols-2 grid-rows-2 gap-5">
        {/* Card 1: RMS value */}
        <div className="slide-panel rounded-md p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-[16px] font-bold tracking-[0.1em] text-cyan-300 slide-subhead-glow">
              1. {c.cards[0].heading}
            </h3>
            <p className="mt-2 font-body text-[15.5px] leading-snug text-slate-200">{c.cards[0].body}</p>
          </div>
          <div className="mt-3 rounded border border-cyan-400/20 bg-[#030916]/85 px-4 py-3 font-math text-[21px] text-white flex items-center justify-center">
            <span className="italic">
              V<sub>rms</sub>
            </span>
            <span className="mx-2">=</span>
            <span className="inline-flex items-center">
              <span className="text-[28px] leading-none mr-0.5">√</span>
              <span className="border-t border-cyan-300/80 px-2 pt-0.5 inline-flex items-center gap-1.5">
                <span className="inline-flex flex-col items-center text-[15px] leading-tight">
                  <span>1</span>
                  <span className="border-t border-slate-300 px-1">T</span>
                </span>
                <span className="inline-flex items-center">
                  <span className="text-[26px] leading-none">∫</span>
                  <span className="inline-flex flex-col justify-between text-[11px] h-7 -ml-0.5 mr-1">
                    <span>T</span>
                    <span>0</span>
                  </span>
                </span>
                <span className="italic">
                  v<sup>2</sup>(t) dt
                </span>
              </span>
            </span>
            <span className="mx-2">=</span>
            <span className="inline-flex flex-col items-center text-[18px] leading-tight">
              <span className="italic">
                V<sub>m</sub>
              </span>
              <span className="border-t border-slate-300 px-1.5">√2</span>
            </span>
          </div>
        </div>

        {/* Card 2: Real power P */}
        <div className="slide-panel rounded-md p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-[16px] font-bold tracking-[0.1em] text-cyan-300 slide-subhead-glow">
              2. {c.cards[1].heading}
            </h3>
            <p className="mt-2 font-body text-[15.5px] leading-snug text-slate-200">{c.cards[1].body}</p>
          </div>
          <div className="mt-3 rounded border border-cyan-400/20 bg-[#030916]/85 px-4 py-3 font-math text-[21px] text-white flex items-center justify-center">
            <span className="italic">P</span>
            <span className="mx-2">=</span>
            <span className="inline-flex flex-col items-center text-[15px] leading-tight mr-1.5">
              <span>1</span>
              <span className="border-t border-slate-300 px-1">T</span>
            </span>
            <span className="inline-flex items-center">
              <span className="text-[26px] leading-none">∫</span>
              <span className="inline-flex flex-col justify-between text-[11px] h-7 -ml-0.5 mr-1">
                <span>T</span>
                <span>0</span>
              </span>
            </span>
            <span className="italic">v(t) i(t) dt</span>
            <span className="mx-2">=</span>
            <span className="italic">
              V<sub>rms</sub> I<sub>rms</sub> cos φ
            </span>
          </div>
        </div>

        {/* Card 3: Apparent & reactive power */}
        <div className="slide-panel rounded-md p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-[16px] font-bold tracking-[0.1em] text-cyan-300 slide-subhead-glow">
              3. {c.cards[2].heading}
            </h3>
            <p className="mt-2 font-body text-[15.5px] leading-snug text-slate-200">{c.cards[2].body}</p>
          </div>
          <div className="mt-3 rounded border border-cyan-400/20 bg-[#030916]/85 px-4 py-2.5 font-math text-[19px] text-white flex flex-col items-center justify-center gap-1">
            <div>
              <span className="italic">
                S = V<sub>rms</sub> I<sub>rms</sub>
              </span>{' '}
              <span className="text-cyan-300 text-[16px]">[VA]</span>
            </div>
            <div>
              <span className="italic">
                Q = V<sub>rms</sub> I<sub>rms</sub> sin φ
              </span>{' '}
              <span className="text-cyan-300 text-[16px]">[VAR]</span>
              <span className="mx-2">,</span>
              <span className="italic">
                S<sup>2</sup> = P<sup>2</sup> + Q<sup>2</sup>
              </span>
            </div>
          </div>
        </div>

        {/* Card 4: Power factor */}
        <div className="slide-panel rounded-md p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-[16px] font-bold tracking-[0.1em] text-cyan-300 slide-subhead-glow">
              4. {c.cards[3].heading}
            </h3>
            <p className="mt-2 font-body text-[15.5px] leading-snug text-slate-200">{c.cards[3].body}</p>
          </div>
          <div className="mt-3 rounded border border-cyan-400/20 bg-[#030916]/85 px-4 py-3 font-math text-[21px] text-white flex items-center justify-center gap-2">
            <span className="italic">PF</span>
            <span>=</span>
            <span className="inline-flex flex-col items-center text-[17px] leading-tight">
              <span className="italic">P</span>
              <span className="border-t border-slate-300 px-1.5 italic">S</span>
            </span>
            <span>=</span>
            <span className="italic">cos φ</span>
            <span className="mx-2">,</span>
            <span className="italic">0 ≤ PF ≤ 1</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * SLIDE 4 — COMPONENTS & THEIR FUNCTION (7-Point Infographic + Original Photo)
 * ========================================================================== */
const Slide4Components: React.FC<{
  activePin: number | null;
  setActivePin?: (pin: number | null) => void;
}> = ({ activePin, setActivePin }) => {
  const c = SLIDE_CONTENT.slide4;
  const allItems = [...c.leftItems, ...c.rightItems];

  return (
    <div className="flex h-full flex-col justify-between py-2">
      <div className="border-b border-cyan-400/25 pb-2">
        <h2 className="font-display text-[32px] font-extrabold tracking-[0.06em] text-white slide-headline-glow">
          {c.title}
        </h2>
      </div>

      <div className="mt-3 grid flex-1 grid-cols-12 gap-4 items-center">
        {/* Left 4 component cards */}
        <div className="col-span-4 flex flex-col gap-2.5">
          {c.leftItems.map((item) => {
            const highlighted = activePin === item.num;
            return (
              <div
                key={item.num}
                onMouseEnter={() => setActivePin?.(item.num)}
                onMouseLeave={() => setActivePin?.(null)}
                className={`slide-panel rounded-md px-3.5 py-2.5 transition-all ${
                  highlighted ? 'border-cyan-300 shadow-[0_0_16px_rgba(0,229,255,0.35)]' : ''
                }`}
              >
                <div className="flex items-center gap-2.5 mb-1">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-400 font-display text-[12px] font-bold text-[#040917]">
                    {item.num}
                  </span>
                  <h3 className="font-body text-[15px] font-bold text-cyan-200">{item.name}</h3>
                </div>
                <p className="font-body text-[13px] leading-snug text-slate-200 pl-8">{item.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Center Prototype Top View Photograph with Numbered Cyan Markers */}
        <div className="col-span-4 flex items-center justify-center">
          <div className="relative rounded-lg border border-cyan-400/60 bg-[#050d20] p-1.5 shadow-[0_0_24px_rgba(0,229,255,0.2)]">
            <div className="relative h-[485px] w-[364px] overflow-hidden rounded">
              <img
                src={PROJECT_IMAGES.prototypeTopClean}
                alt="Top view of Digital Power Factor Meter prototype"
                className="h-full w-full object-cover"
              />
              {allItems.map((item) => {
                const highlighted = activePin === item.num;
                return (
                  <button
                    key={item.num}
                    type="button"
                    onMouseEnter={() => setActivePin?.(item.num)}
                    onMouseLeave={() => setActivePin?.(null)}
                    style={{ left: `${item.pin.x}%`, top: `${item.pin.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white font-display text-[13px] font-bold transition-transform ${
                      highlighted
                        ? 'scale-125 bg-cyan-300 text-[#040917] shadow-[0_0_14px_#00E5FF]'
                        : 'bg-[#0891B2] text-white shadow-[0_0_8px_rgba(0,0,0,0.8)]'
                    }`}
                  >
                    {item.num}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 3 component cards */}
        <div className="col-span-4 flex flex-col gap-4">
          {c.rightItems.map((item) => {
            const highlighted = activePin === item.num;
            return (
              <div
                key={item.num}
                onMouseEnter={() => setActivePin?.(item.num)}
                onMouseLeave={() => setActivePin?.(null)}
                className={`slide-panel rounded-md px-4 py-3.5 transition-all ${
                  highlighted ? 'border-cyan-300 shadow-[0_0_16px_rgba(0,229,255,0.35)]' : ''
                }`}
              >
                <div className="flex items-center gap-2.5 mb-1.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-400 font-display text-[12px] font-bold text-[#040917]">
                    {item.num}
                  </span>
                  <h3 className="font-body text-[15.5px] font-bold text-cyan-200">{item.name}</h3>
                </div>
                <p className="font-body text-[13.5px] leading-snug text-slate-200 pl-8">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * SLIDE 5 — SYSTEM BLOCK DIAGRAM & WORKING PRINCIPLE
 * ========================================================================== */
const Slide5BlockDiagram: React.FC = () => {
  const c = SLIDE_CONTENT.slide5;
  return (
    <div className="flex h-full flex-col justify-between py-2">
      <div className="border-b border-cyan-400/25 pb-2.5">
        <h2 className="font-display text-[32px] font-extrabold tracking-[0.06em] text-white slide-headline-glow">
          {c.title}
        </h2>
      </div>

      {/* Futuristic Signal Flow Block Diagram */}
      <div className="relative my-2 flex items-center justify-center rounded-lg border border-cyan-400/25 bg-[#050e22]/75 px-6 py-5">
        <svg className="h-[250px] w-full max-w-[1090px]" viewBox="0 0 1090 250" fill="none">
          <defs>
            <marker id="arrow-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#00E5FF" />
            </marker>
          </defs>

          {/* Connecting lines with glowing cyan arrows */}
          <line x1="168" y1="125" x2="212" y2="125" stroke="#00E5FF" strokeWidth="2.5" markerEnd="url(#arrow-cyan)" />
          <line x1="396" y1="108" x2="452" y2="54" stroke="#00E5FF" strokeWidth="2.5" markerEnd="url(#arrow-cyan)" />
          <line x1="396" y1="142" x2="452" y2="196" stroke="#00E5FF" strokeWidth="2.5" markerEnd="url(#arrow-cyan)" />
          <line x1="680" y1="54" x2="736" y2="108" stroke="#00E5FF" strokeWidth="2.5" markerEnd="url(#arrow-cyan)" />
          <line x1="680" y1="196" x2="736" y2="142" stroke="#00E5FF" strokeWidth="2.5" markerEnd="url(#arrow-cyan)" />
          <line x1="902" y1="125" x2="938" y2="125" stroke="#00E5FF" strokeWidth="2.5" markerEnd="url(#arrow-cyan)" />

          {/* Node 1: 220 V AC mains */}
          <rect x="6" y="75" width="160" height="100" rx="10" fill="#091B3A" stroke="#38BDF8" strokeWidth="1.8" />
          <text x="86" y="130" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="700" fontFamily="Exo 2, sans-serif">
            220 V AC mains
          </text>

          {/* Node 2: Step-down transformer 12 V */}
          <rect x="216" y="75" width="180" height="100" rx="10" fill="#091B3A" stroke="#38BDF8" strokeWidth="1.8" />
          <text x="306" y="118" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="700" fontFamily="Exo 2, sans-serif">
            Step-down
          </text>
          <text x="306" y="142" textAnchor="middle" fill="#67E8F9" fontSize="15" fontWeight="600" fontFamily="Exo 2, sans-serif">
            transformer 12 V
          </text>

          {/* Node 3A: Voltage conditioning */}
          <rect x="456" y="10" width="224" height="88" rx="10" fill="#083344" stroke="#00E5FF" strokeWidth="2" />
          <text x="568" y="47" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="700" fontFamily="Exo 2, sans-serif">
            Voltage conditioning
          </text>
          <text x="568" y="71" textAnchor="middle" fill="#A5F3FC" fontSize="14" fontWeight="600" fontFamily="JetBrains Mono, monospace">
            (C1, R1, R6, R2, R5, C2)
          </text>

          {/* Node 3B: Load + ACS712 */}
          <rect x="456" y="152" width="224" height="88" rx="10" fill="#083344" stroke="#00E5FF" strokeWidth="2" />
          <text x="568" y="190" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="700" fontFamily="Exo 2, sans-serif">
            Load + ACS712
          </text>
          <text x="568" y="213" textAnchor="middle" fill="#A5F3FC" fontSize="15" fontWeight="600" fontFamily="Exo 2, sans-serif">
            current sensor
          </text>

          {/* Node 4: Arduino Uno ADC */}
          <rect x="740" y="75" width="162" height="100" rx="10" fill="#091B3A" stroke="#38BDF8" strokeWidth="1.8" />
          <text x="821" y="118" textAnchor="middle" fill="#FFFFFF" fontSize="15.5" fontWeight="700" fontFamily="Exo 2, sans-serif">
            Arduino Uno ADC
          </text>
          <text x="821" y="142" textAnchor="middle" fill="#67E8F9" fontSize="15" fontWeight="600" fontFamily="Exo 2, sans-serif">
            + calculation
          </text>

          {/* Node 5: 16x2 LCD */}
          <rect x="942" y="75" width="142" height="100" rx="10" fill="#091B3A" stroke="#00E5FF" strokeWidth="2" />
          <text x="1013" y="118" textAnchor="middle" fill="#FFFFFF" fontSize="15.5" fontWeight="700" fontFamily="Exo 2, sans-serif">
            16×2 LCD
          </text>
          <text x="1013" y="143" textAnchor="middle" fill="#00E5FF" fontSize="15" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            V | I | P | PF
          </text>
        </svg>
      </div>

      {/* Working Principle Steps */}
      <div className="slide-panel rounded-md px-6 py-4">
        <div className="grid grid-cols-1 gap-1.5 font-body text-[15.5px] leading-relaxed text-slate-200">
          <p>
            <span className="font-display text-cyan-300 font-bold mr-1.5">1.</span>
            {c.steps[0].text}{' '}
            <span className="font-display text-cyan-300 font-bold ml-2 mr-1.5">2.</span>
            {c.steps[1].text}
          </p>
          <p>
            <span className="font-display text-cyan-300 font-bold mr-1.5">3.</span>
            {c.steps[2].text}{' '}
            <span className="font-display text-cyan-300 font-bold ml-2 mr-1.5">4.</span>
            {c.steps[3].text}{' '}
            <span className="font-display text-cyan-300 font-bold ml-2 mr-1.5">5.</span>
            {c.steps[4].text}
          </p>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * SLIDE 6 — VOLTAGE MEASUREMENT STAGE
 * ========================================================================== */
const Slide6VoltageStage: React.FC = () => {
  const c = SLIDE_CONTENT.slide6;
  return (
    <div className="flex h-full flex-col justify-between py-2">
      <div className="border-b border-cyan-400/25 pb-2.5">
        <h2 className="font-display text-[34px] font-extrabold tracking-[0.06em] text-white slide-headline-glow">
          {c.title}
        </h2>
      </div>

      <div className="mt-3 grid flex-1 grid-cols-12 gap-5 items-stretch">
        {/* Left: Proteus Voltage-Conditioning Circuit + Key Idea */}
        <div className="col-span-6 flex flex-col justify-between gap-3">
          <div className="rounded-lg border border-cyan-400/50 bg-[#050d20] p-2.5 shadow-[0_0_20px_rgba(0,229,255,0.16)]">
            <div className="rounded bg-white p-3 flex items-center justify-center">
              <img
                src={PROJECT_IMAGES.voltageCircuit}
                alt={c.caption}
                className="h-[245px] w-full object-contain"
              />
            </div>
            <div className="mt-2 px-1 font-body text-[13.5px] italic text-cyan-200">{c.caption}</div>
          </div>

          <div className="slide-panel rounded-md p-4 flex-1 flex flex-col justify-center">
            <h3 className="font-display text-[15px] font-bold tracking-[0.12em] text-cyan-300 slide-subhead-glow mb-1.5">
              {c.keyIdeaTitle}
            </h3>
            <p className="font-body text-[15px] leading-snug text-slate-200">{c.keyIdeaText}</p>
            <div className="mt-2.5 rounded border border-cyan-400/25 bg-[#030916]/85 px-3 py-2 font-math text-[19px] text-white flex items-center justify-center gap-2">
              <span className="italic">
                V<sub>bias</sub>
              </span>
              <span>= 5 ·</span>
              <span className="inline-flex flex-col items-center text-[15px] leading-tight">
                <span>R₅</span>
                <span className="border-t border-slate-300 px-1">R₂ + R₅</span>
              </span>
              <span>= 2.5 V</span>
              <span className="text-cyan-300 mx-1">⇒</span>
              <span className="italic">ADC ≈ 512</span>
            </div>
          </div>
        </div>

        {/* Right: Component Roles C1, R1+R6, R2=R5+C2 */}
        <div className="col-span-6 flex flex-col justify-between gap-4">
          <div className="slide-panel rounded-md p-4">
            <h3 className="font-display text-[15.5px] font-bold tracking-[0.08em] text-cyan-300 slide-subhead-glow mb-1.5">
              {c.blocks[0].title}
            </h3>
            <p className="font-body text-[15.5px] leading-relaxed text-slate-200">{c.blocks[0].desc}</p>
          </div>

          <div className="slide-panel rounded-md p-4">
            <h3 className="font-display text-[15.5px] font-bold tracking-[0.08em] text-cyan-300 slide-subhead-glow mb-1.5">
              {c.blocks[1].title}
            </h3>
            <p className="font-body text-[15.5px] leading-relaxed text-slate-200">{c.blocks[1].desc}</p>
          </div>

          <div className="slide-panel rounded-md p-4 flex-1 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-[15.5px] font-bold tracking-[0.08em] text-cyan-300 slide-subhead-glow mb-1.5">
                {c.blocks[2].title}
              </h3>
              <p className="font-body text-[15.5px] leading-relaxed text-slate-200">{c.blocks[2].desc}</p>
            </div>
            <div className="mt-2.5 rounded border border-cyan-400/25 bg-[#030916]/85 px-3 py-2.5 font-math text-[20px] text-white flex items-center justify-center gap-2">
              <span className="italic">
                v<sub>n</sub>
              </span>
              <span>=</span>
              <span className="inline-flex flex-col items-center text-[17px] leading-tight">
                <span>
                  (ADC<sub>n</sub> − 512) × 5 / 1023
                </span>
                <span className="border-t border-slate-300 w-full text-center italic pt-0.5">k</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * SLIDE 7 — COMPLETE SCHEMATIC & CURRENT MEASUREMENT
 * ========================================================================== */
const Slide7SchematicCurrent: React.FC = () => {
  const c = SLIDE_CONTENT.slide7;
  return (
    <div className="flex h-full flex-col justify-between py-2">
      <div className="border-b border-cyan-400/25 pb-2.5">
        <h2 className="font-display text-[32px] font-extrabold tracking-[0.06em] text-white slide-headline-glow">
          {c.title}
        </h2>
      </div>

      <div className="mt-3 grid flex-1 grid-cols-12 gap-5 items-stretch">
        {/* Left: Full Proteus Schematic */}
        <div className="col-span-7 flex flex-col">
          <div className="flex-1 rounded-lg border border-cyan-400/55 bg-[#050d20] p-2.5 shadow-[0_0_24px_rgba(0,229,255,0.18)] flex flex-col justify-between">
            <div className="flex-1 overflow-hidden rounded border border-cyan-400/25 bg-[#e6e7d8] flex items-center justify-center">
              <img
                src={PROJECT_IMAGES.completeSchematic}
                alt={c.caption}
                className="h-[445px] w-full object-contain"
              />
            </div>
            <div className="mt-2 flex items-center justify-between px-1">
              <span className="font-body text-[14px] italic text-cyan-200">{c.caption}</span>
              <span className="font-mono-tech text-[12px] text-cyan-400">TR1 · U2 · ARD1 · PCF8574 · LCD1</span>
            </div>
          </div>
        </div>

        {/* Right: ACS712-05B (U2) & Load & LCD */}
        <div className="col-span-5 flex flex-col gap-5">
          <div className="slide-panel rounded-md p-5 flex-1 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-[17px] font-bold tracking-[0.1em] text-cyan-300 slide-subhead-glow mb-3">
                {c.sensorTitle}
              </h3>
              <ul className="space-y-2.5 font-body text-[16px] text-slate-200">
                {c.sensorBullets.map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 rotate-45 bg-cyan-400 shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4 rounded border border-cyan-400/25 bg-[#030916]/85 px-4 py-3.5 font-math text-[19px] text-white flex items-center justify-center gap-2">
              <span className="italic">
                V<sub>OUT</sub>
              </span>
              <span>= 2.5 + 0.185</span>
              <span className="italic">I</span>
              <span className="text-cyan-300 mx-1">⇒</span>
              <span className="italic">I</span>
              <span>=</span>
              <span className="inline-flex flex-col items-center text-[16px] leading-tight">
                <span className="italic">
                  V<sub>OUT</sub> − 2.5
                </span>
                <span className="border-t border-slate-300 w-full text-center pt-0.5">0.185</span>
              </span>
            </div>
          </div>

          <div className="slide-panel rounded-md p-5 flex-1 flex flex-col justify-center">
            <h3 className="font-display text-[17px] font-bold tracking-[0.1em] text-cyan-300 slide-subhead-glow mb-3">
              {c.loadTitle}
            </h3>
            <ul className="space-y-3 font-body text-[16px] text-slate-200">
              {c.loadBullets.map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 rotate-45 bg-cyan-400 shrink-0" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * SLIDE 8 — HOW THE PROTOTYPE WAS ASSEMBLED (Inspired by Reference Page 8: Numbered 01..06 + Photo)
 * ========================================================================== */
const Slide8Assembly: React.FC = () => {
  const c = SLIDE_CONTENT.slide8;
  return (
    <div className="flex h-full flex-col justify-between py-2">
      <div className="border-b border-cyan-400/25 pb-2.5">
        <h2 className="font-display text-[32px] font-extrabold tracking-[0.06em] text-white slide-headline-glow">
          {c.title}
        </h2>
      </div>

      <div className="mt-3 grid flex-1 grid-cols-12 gap-6 items-center">
        {/* Left: Prototype Assembly Photo */}
        <div className="col-span-5 flex items-center justify-center">
          <div className="rounded-lg border border-cyan-400/60 bg-[#050d20] p-2 shadow-[0_0_24px_rgba(0,229,255,0.2)]">
            <img
              src={PROJECT_IMAGES.prototypeTopClean}
              alt="Assembled Digital Power Factor Meter prototype"
              className="h-[480px] w-[360px] rounded object-cover"
            />
          </div>
        </div>

        {/* Right: 6 Numbered Assembly Stages */}
        <div className="col-span-7 flex flex-col gap-3">
          {c.stages.map((s) => (
            <div key={s.num} className="slide-panel rounded-md px-4 py-2.5 flex items-center gap-4">
              <span className="font-display text-[28px] font-black tracking-wider text-white slide-headline-glow w-12 shrink-0 text-center">
                {s.num}
              </span>
              <div className="h-8 w-[1px] bg-cyan-400/35 shrink-0" />
              <p className="font-body text-[15.5px] leading-snug text-slate-200">
                <strong className="text-cyan-200 font-semibold mr-1.5">{s.title}</strong>
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * SLIDE 9 — SOFTWARE ALGORITHM & OPERATING PROCEDURE
 * ========================================================================== */
const Slide9Software: React.FC = () => {
  const c = SLIDE_CONTENT.slide9;
  return (
    <div className="flex h-full flex-col justify-between py-2">
      <div className="border-b border-cyan-400/25 pb-2.5">
        <h2 className="font-display text-[32px] font-extrabold tracking-[0.06em] text-white slide-headline-glow">
          {c.title}
        </h2>
      </div>

      <div className="mt-3 grid flex-1 grid-cols-12 gap-5 items-stretch">
        {/* Left: Arduino Algorithm & Summation Equations */}
        <div className="col-span-6 slide-panel rounded-md p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-[15.5px] font-bold tracking-[0.1em] text-cyan-300 slide-subhead-glow mb-3">
              {c.algoTitle}
            </h3>
            <ul className="space-y-2.5 font-body text-[15.5px] text-slate-200">
              {c.algoBullets.map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 rotate-45 bg-cyan-400 shrink-0" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <div className="mt-3 rounded border border-cyan-400/25 bg-[#030916]/85 px-4 py-3 font-math text-[19px] text-white space-y-2.5">
              {/* Row 1: Vrms, Irms */}
              <div className="flex flex-wrap items-center justify-center gap-4">
                <span className="inline-flex items-center">
                  <span className="italic">
                    V<sub>rms</sub>
                  </span>
                  <span className="mx-1.5">=</span>
                  <span className="text-[24px] leading-none">√</span>
                  <span className="border-t border-cyan-300/80 px-1.5 pt-0.5 inline-flex items-center gap-1">
                    <span className="text-[14px]">1/N</span>
                    <span className="inline-flex items-center">
                      <span className="text-[22px] leading-none">∑</span>
                      <span className="text-[10px] flex flex-col justify-between h-6 ml-0.5 mr-1">
                        <span>N</span>
                        <span>n=1</span>
                      </span>
                    </span>
                    <span className="italic">
                      v<sub>n</sub>
                      <sup>2</sup>
                    </span>
                  </span>
                </span>
                <span>,</span>
                <span className="inline-flex items-center">
                  <span className="italic">
                    I<sub>rms</sub>
                  </span>
                  <span className="mx-1.5">=</span>
                  <span className="text-[24px] leading-none">√</span>
                  <span className="border-t border-cyan-300/80 px-1.5 pt-0.5 inline-flex items-center gap-1">
                    <span className="text-[14px]">1/N</span>
                    <span className="inline-flex items-center">
                      <span className="text-[22px] leading-none">∑</span>
                      <span className="text-[10px] flex flex-col justify-between h-6 ml-0.5 mr-1">
                        <span>N</span>
                        <span>n=1</span>
                      </span>
                    </span>
                    <span className="italic">
                      i<sub>n</sub>
                      <sup>2</sup>
                    </span>
                  </span>
                </span>
              </div>

              {/* Row 2: P, S, PF */}
              <div className="flex flex-wrap items-center justify-center gap-3">
                <span className="inline-flex items-center">
                  <span className="italic">P</span>
                  <span className="mx-1">=</span>
                  <span className="text-[14px] mr-1">1/N</span>
                  <span className="text-[22px] leading-none">∑</span>
                  <span className="text-[10px] flex flex-col justify-between h-6 ml-0.5 mr-1">
                    <span>N</span>
                    <span>n=1</span>
                  </span>
                  <span className="italic">
                    v<sub>n</sub> i<sub>n</sub>
                  </span>
                </span>
                <span>,</span>
                <span className="italic">
                  S = V<sub>rms</sub> I<sub>rms</sub>
                </span>
                <span>,</span>
                <span className="inline-flex items-center gap-1">
                  <span className="italic">PF =</span>
                  <span className="inline-flex flex-col items-center text-[15px] leading-tight">
                    <span className="italic">P</span>
                    <span className="border-t border-slate-300 px-1 italic">S</span>
                  </span>
                </span>
              </div>
            </div>
          </div>

          <p className="mt-3 font-body text-[16px] text-cyan-200 font-medium">{c.algoFooter}</p>
        </div>

        {/* Right: Operating Procedure + Safety Note */}
        <div className="col-span-6 flex flex-col gap-4">
          <div className="slide-panel rounded-md p-5 flex-1">
            <h3 className="font-display text-[15.5px] font-bold tracking-[0.1em] text-cyan-300 slide-subhead-glow mb-3">
              {c.operateTitle}
            </h3>
            <ul className="space-y-3 font-body text-[16px] text-slate-200">
              {c.operateSteps.map((step) => (
                <li key={step} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 rotate-45 bg-cyan-400 shrink-0" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="slide-panel-alert rounded-md p-5">
            <h3 className="font-display text-[15.5px] font-bold tracking-[0.12em] text-rose-400 mb-2">
              {c.safetyTitle}
            </h3>
            <p className="font-body text-[16px] leading-relaxed text-rose-100">{c.safetyText}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * SLIDE 10 — DEMONSTRATION, RESULTS & CONCLUSION
 * ========================================================================== */
const Slide10Results: React.FC = () => {
  const c = SLIDE_CONTENT.slide10;
  return (
    <div className="flex h-full flex-col justify-between py-2">
      <div className="border-b border-cyan-400/25 pb-2.5">
        <h2 className="font-display text-[32px] font-extrabold tracking-[0.06em] text-white slide-headline-glow">
          {c.title}
        </h2>
      </div>

      <div className="mt-3 grid flex-1 grid-cols-12 gap-5 items-stretch">
        {/* Left: Working Prototype Demo Photo + Sample LCD Reading */}
        <div className="col-span-6 flex flex-col justify-between gap-3">
          <div className="rounded-lg border border-cyan-400/55 bg-[#050d20] p-2.5 shadow-[0_0_24px_rgba(0,229,255,0.18)]">
            <div className="overflow-hidden rounded border border-cyan-400/25">
              <img
                src={PROJECT_IMAGES.prototypeDemoLcd}
                alt={c.demoCaption}
                className="h-[290px] w-full object-cover"
              />
            </div>
            <div className="mt-2 px-1 font-body text-[13.5px] italic text-cyan-200">{c.demoCaption}</div>
          </div>

          <div className="slide-panel rounded-md p-4 flex-1 flex flex-col justify-center">
            <h3 className="font-display text-[15px] font-bold tracking-[0.12em] text-cyan-300 slide-subhead-glow mb-1.5">
              {c.sampleTitle}
            </h3>
            <p className="font-mono-tech text-[16px] font-semibold text-white">{c.sampleReading}</p>
            <div className="mt-2 rounded border border-cyan-400/25 bg-[#030916]/85 px-3 py-2 font-math text-[19px] text-white flex items-center justify-center gap-2">
              <span className="italic">S = 10.3 × 0.27 ≈ 2.78 VA</span>
              <span className="text-cyan-300 mx-1">⇒</span>
              <span className="italic">PF =</span>
              <span className="inline-flex flex-col items-center text-[15px] leading-tight">
                <span>1.8</span>
                <span className="border-t border-slate-300 px-1">2.78</span>
              </span>
              <span className="italic">≈ 0.65</span>
            </div>
          </div>
        </div>

        {/* Right: Conclusion */}
        <div className="col-span-6 slide-panel rounded-md p-6 flex flex-col justify-center">
          <h3 className="font-display text-[18px] font-bold tracking-[0.14em] text-cyan-300 slide-subhead-glow mb-4">
            {c.conclusionTitle}
          </h3>
          <ul className="space-y-4 font-body text-[17px] leading-relaxed text-slate-100">
            {c.conclusionBullets.map((b) => (
              <li key={b} className="flex items-start gap-3">
                <span className="mt-2.5 h-2 w-2 rotate-45 bg-cyan-400 shrink-0 shadow-[0_0_8px_#00E5FF]" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
