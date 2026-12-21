"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import SplitText from "@/components/animations/SplitTextLines";
import { Reveal } from "@/components/animations/Reveal";
import { SectionMeta } from "@/components/shared/SectionMeta";

export type GlobalContent = {
  metaLabel: string;
  headline: string[];
  coverageNote: string;
  lanes: { code: string; label: string; note: string }[];
  sideNote: string;
  linkLabel: string;
  thumbNote: string;
  imageBg: { src: string; alt: string };
  imageThumb: { src: string; alt: string };
};

const FALLBACK: GlobalContent = {
  metaLabel: "Global Connectivity",
  headline: ["Based in India.", "*Reaching* where you operate."],
  coverageNote:
    "LIVE PHARMA is structured to serve pharmaceutical buyers in India and international markets. Specific destination markets are confirmed per enquiry according to product category, documentation and logistics feasibility.",
  lanes: [
    { code: "IN", label: "India", note: "Home base — enquiry handling and coordination" },
    { code: "EX", label: "International", note: "Buyer markets confirmed per enquiry" },
  ],
  sideNote: "Specific destination markets are confirmed per enquiry. We publish a location only once it is operationally verified.",
  linkLabel: "Global presence",
  thumbNote: "Moving by sea and air,\n*documented at every step.*",
  imageBg: { src: "/images/port-night.jpg", alt: "Illuminated port skyline reflected on water at night" },
  imageThumb: { src: "/images/port-dusk.jpg", alt: "Container terminal at dusk with gantry cranes and a laden ship" },
};

/**
 * Minimal dotted world map rendered as an abstract dot-matrix from a compact
 * bitmask. Stylised rather than cartographically precise — and deliberately
 * limited to what can be verified: India as home base, international buyer
 * markets confirmed per enquiry. No fabricated office pins or volumes.
 */
const ROWS = [
  ".............................######...........................................",
  ".................##..........#####......................##.#####.#............",
  "......##.#############.......#####..........#......####.################......",
  "....###################.....####..........#############################.####..",
  "...#############.#######....###.........####..###.#########################...",
  "...#......###########.###.............#####.##############################....",
  "...........#######.#.####..............##.###.##########.##############.......",
  "............###############............#################.############.........",
  "............##############...........###########.####################.........",
  "............#####.######.............#####.##.#######################.........",
  ".............##########................###.....#########.###########..........",
  "..............########................########..#.################............",
  "...............###...#..............######.###...#############.##.............",
  "....................................##.########......#######.####.............",
  "..................##.................###########........#.#####...............",
  "....................#..............#############.......##..###................",
  ".....................#####..........##############......#...##................",
  "......................#####..........###.#########............................",
  "......................######.............########...........#.................",
  "......................########...........########............####.............",
  "......................#########..........#######...............###............",
  ".......................########..........#######.....................#........",
  ".......................######.#..........#######.#................#####.......",
  "........................#######..........######..#..............#######.......",
  "........................######...........######.................########......",
  "........................#####.............###...................#.######......",
  ".......................#####...............#....................##.#####......",
  ".......................####...........................................##....#.",
  ".......................###.................................................##.",
  ".......................#......................................................",
  ".......................#......................................................",
  "..............................................................................",
];

const COLS = ROWS[0].length;
const CELL = 10;
const W = COLS * CELL;
const H = ROWS.length * CELL;

/* Anchor: longitude 78.5E, latitude 21N — the Indian subcontinent */
const HOME = { x: 560.1, y: 138.8 };

export default function GlobalConnectivity({ content }: { content?: GlobalContent }) {
  const c = { ...FALLBACK, ...(content || {}) } as GlobalContent;
  const globalPresence = { lanes: c.lanes?.length ? c.lanes : FALLBACK.lanes, coverageNote: c.coverageNote };
  const rootRef = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const dots = useMemo(() => {
    const out: { x: number; y: number; r: number; delay: number }[] = [];
    for (let r = 0; r < ROWS.length; r++) {
      for (let c = 0; c < COLS; c++) {
        if (ROWS[r][c] === "#") {
          out.push({
            x: c * CELL + CELL / 2,
            y: r * CELL + CELL / 2,
            r: 1.9,
            delay: (c / COLS) * 0.9 + Math.random() * 0.35,
          });
        }
      }
    }
    return out;
  }, []);

  useGSAP(
    () => {
      const root = rootRef.current;
      const svg = svgRef.current;
      if (!root || !svg) return;
      if (prefersReducedMotion()) return;

      const ctx = gsap.context(() => {
        gsap.fromTo(
          svg.querySelectorAll("circle[data-dot]"),
          { opacity: 0, scale: 0.2, transformOrigin: "center" },
          {
            opacity: 0.9,
            scale: 1,
            duration: 0.9,
            ease: "power2.out",
            stagger: { each: 0.0016, from: "random" },
            scrollTrigger: { trigger: svg, start: "top 78%", once: true },
          }
        );

        /* pulse ring */
        gsap.fromTo(
          "[data-pulse-ring]",
          { scale: 0.4, opacity: 0.9, transformOrigin: "center" },
          { scale: 2.6, opacity: 0, duration: 2.6, ease: "power1.out", repeat: -1 }
        );
        gsap.fromTo(
          "[data-pulse-ring-2]",
          { scale: 0.4, opacity: 0.7, transformOrigin: "center" },
          { scale: 2.2, opacity: 0, duration: 2.6, ease: "power1.out", repeat: -1, delay: 1.3 }
        );

        /* dashed arcs draw in */
        gsap.utils.toArray<SVGPathElement>("[data-arc]").forEach((arc, i) => {
          const len = arc.getTotalLength();
          gsap.set(arc, { strokeDasharray: len, strokeDashoffset: len, opacity: 0.85 });
          gsap.to(arc, {
            strokeDashoffset: 0,
            duration: 2.4,
            delay: 0.5 + i * 0.35,
            ease: "power2.inOut",
            scrollTrigger: { trigger: svg, start: "top 70%", once: true },
          });
        });
      }, root);

      return () => ctx.revert();
    },
    { scope: rootRef }
  );

  /* abstract arcs radiating from India — "connections", not claimed routes */
  const arcs = [
    `M ${HOME.x} ${HOME.y} Q ${HOME.x - W * 0.02} ${HOME.y - H * 0.78} ${W * 0.47} ${H * 0.34}`,  // toward Europe
    `M ${HOME.x} ${HOME.y} Q ${HOME.x + W * 0.12} ${HOME.y - H * 0.55} ${W * 0.78} ${H * 0.44}`, // toward East Asia
    `M ${HOME.x} ${HOME.y} Q ${HOME.x - W * 0.1} ${HOME.y + H * 0.12} ${W * 0.5} ${H * 0.56}`,   // toward the Gulf / Africa
    `M ${HOME.x} ${HOME.y} Q ${HOME.x + W * 0.14} ${HOME.y + H * 0.2} ${W * 0.83} ${H * 0.76}`,  // toward Oceania
  ];

  return (
    <section ref={rootRef} id="global" className="relative overflow-hidden bg-ink text-ivory">
      {/* faint imagery backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.16]">
        <Image src={c.imageBg.src} alt="" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/70 to-ink" />
      </div>

      <div className="wrap relative pb-24 pt-24 lg:pb-32 lg:pt-32">
        {/* head */}
        <div className="grid grid-cols-12 items-end gap-6">
          <div className="col-span-12 lg:col-span-8">
            <SectionMeta index="06" label={c.metaLabel} />
            <h2 className="d-1 mt-6 font-sans font-extrabold uppercase" style={{ letterSpacing: "-0.035em" }}>
              {(c.headline || FALLBACK.headline).map((line, i) => (
                <SplitText key={i} as="span" text={line} onScroll delay={i * 0.08} className="block" />
              ))}
            </h2>
          </div>
          <Reveal className="col-span-12 lg:col-span-4" delay={0.12}>
            <p className="body-copy text-ivory/60">{c.coverageNote}</p>
          </Reveal>
        </div>

        {/* map panel */}
        <div className="relative mt-14 overflow-hidden border border-ivory/[0.1] bg-ink-950/60 backdrop-blur-sm lg:mt-16">
          <div className="grid grid-cols-12">
            <div className="relative col-span-12 lg:col-span-8 lg:border-r lg:border-ivory/[0.1]">
              <div className="relative aspect-[2.1/1] w-full p-4 sm:p-8">
                <svg
                  ref={svgRef}
                  viewBox={`0 0 ${W} ${H}`}
                  className="h-full w-full overflow-visible"
                  aria-label="Stylised dotted world map with LIVE PHARMA anchored in India"
                  role="img"
                >
                  <defs>
                    <radialGradient id="gc-glow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#2CC9BE" stopOpacity="0.5" />
                      <stop offset="100%" stopColor="#2CC9BE" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="gc-arc" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#2CC9BE" stopOpacity="0.95" />
                      <stop offset="100%" stopColor="#2CC9BE" stopOpacity="0.1" />
                    </linearGradient>
                  </defs>

                  {/* landmass dots */}
                  <g>
                    {dots.map((d, i) => (
                      <circle key={i} data-dot cx={d.x} cy={d.y} r={d.r} fill="#9BA7B0" opacity={0} />
                    ))}
                  </g>

                  {/* connection arcs */}
                  <g fill="none" strokeLinecap="round">
                    {arcs.map((d, i) => (
                      <path key={i} data-arc d={d} stroke="url(#gc-arc)" strokeWidth="1.4" strokeDasharray="4 6" opacity="0" />
                    ))}
                  </g>

                  {/* home anchor */}
                  <g>
                    <circle cx={HOME.x} cy={HOME.y} r="46" fill="url(#gc-glow)" />
                    <circle data-pulse-ring cx={HOME.x} cy={HOME.y} r="10" fill="none" stroke="#2CC9BE" strokeWidth="1.5" />
                    <circle data-pulse-ring-2 cx={HOME.x} cy={HOME.y} r="10" fill="none" stroke="#2CC9BE" strokeWidth="1.2" />
                    <circle cx={HOME.x} cy={HOME.y} r="4.5" fill="#2CC9BE" />
                    <circle cx={HOME.x} cy={HOME.y} r="8.5" fill="none" stroke="#2CC9BE" strokeWidth="1" opacity="0.6" />

                    {/* label */}
                    <g transform={`translate(${HOME.x + 16}, ${HOME.y - 13})`}>
                      <rect x="0" y="-15" width="76" height="23" rx="2" fill="#040D14" opacity="0.9" />
                      <text x="9" y="0.5" fontSize="10" fontWeight="700" letterSpacing="2.2" fill="#F3EFE6">
                        INDIA · HQ
                      </text>
                    </g>
                  </g>
                </svg>

                {/* legend */}
                <div className="absolute bottom-4 left-4 flex items-center gap-5 text-[10.5px] font-bold uppercase tracking-label text-ivory/55 sm:bottom-6 sm:left-8">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-teal-bright" /> Home base
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="h-px w-5 border-t border-dashed border-teal-bright/70" /> Connections per enquiry
                  </span>
                </div>
              </div>
            </div>

            {/* side ledger */}
            <div className="col-span-12 flex flex-col justify-between gap-8 p-6 lg:col-span-4 lg:p-9">
              <div>
                <p className="eyebrow text-silver">Verified presence</p>
                <div className="mt-5 border-t border-ivory/[0.12]">
                  {globalPresence.lanes.map((l) => (
                    <div key={l.code} className="flex items-start justify-between gap-4 border-b border-ivory/[0.12] py-4">
                      <div>
                        <p className="font-display text-[1.5rem] leading-none text-ivory">{l.label}</p>
                        <p className="mt-1.5 text-[12.5px] leading-snug text-ivory/55">{l.note}</p>
                      </div>
                      <span className="mt-1 rounded-full border border-teal-bright/40 px-2.5 py-1 text-[10px] font-bold tracking-label text-teal-bright">
                        {l.code}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="mt-5 text-[12.5px] leading-relaxed text-ivory/50">{c.sideNote}</p>
              </div>

              <div>
                <Link href="/global-presence" className="group inline-flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-label text-teal-bright">
                  <span className="link-line pb-1">{c.linkLabel || "Global presence"}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" strokeWidth={2} />
                </Link>
                <div className="mt-6 flex items-center gap-4">
                  <div className="relative h-14 w-24 overflow-hidden">
                    <Image src={c.imageThumb.src} alt={c.imageThumb.alt} fill sizes="96px" className="object-cover" />
                  </div>
                  <p className="text-[11.5px] leading-snug text-ivory/50">
                    {(c.thumbNote || FALLBACK.thumbNote).split("\n").map((ln, i) => {
                      const italic = ln.includes("*");
                      return (
                        <span key={i} className={italic ? "block italic text-ivory/70" : "block"}>
                          {ln.replace(/\*/g, "")}
                        </span>
                      );
                    })}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
