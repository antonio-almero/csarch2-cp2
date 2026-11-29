import { useLayoutEffect, useRef, useState } from "react";
import { STATUS_COLORS, type AccessStatus } from "../utils/accesses";

// Animated arrows for one access: CPU -> cache, then the data flow back depending on the read policy.
//   Hit:                     CPU -> cache, cache -> CPU
//   Miss, load-through:      CPU -> cache, memory -> cache AND memory -> CPU at the same time
//   Miss, non-load-through:  CPU -> cache, memory -> cache, then cache -> CPU
// Render it inside a `relative` box that contains the CPU image, <CacheBlocks> and <MemoryBlocks>.
// It finds them through their data-cpu / data-mem-block / data-cache-line attributes.
// Give it key={step} so it remounts, and the animation replays, on every step.

const SEG = 0.6; // seconds per arrow
const REQUEST_COLOR = "#000080";

type Segment = { d: string; color: string; begin: number };

export function AccessArrow({ block, cacheLine, status, readPolicy }: { block: number; cacheLine: number; status: AccessStatus; readPolicy: string }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [segments, setSegments] = useState<Segment[]>([]);

  useLayoutEffect(() => {
    const box = svgRef.current?.parentElement;
    if (!box) return;
    const scroller = box.querySelector<HTMLElement>("[data-mem-scroll]");
    const memRow = box.querySelector<HTMLElement>(`[data-mem-block="${block}"]`);
    const cacheRow = box.querySelector<HTMLElement>(`[data-cache-line="${cacheLine}"]`);
    const cpu = box.querySelector<HTMLElement>("[data-cpu]");
    if (!scroller || !memRow || !cacheRow || !cpu) return;

    // Scroll main memory so the accessed block sits in the middle.
    const s = scroller.getBoundingClientRect();
    const r = memRow.getBoundingClientRect();
    scroller.scrollTop += r.top - s.top - s.height / 2 + r.height / 2;

    const curve = (x1: number, y1: number, x2: number, y2: number) => {
      const bend = (x2 - x1) / 2;
      return `M ${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 - bend} ${y2}, ${x2} ${y2}`;
    };

    const draw = () => {
      const b = box.getBoundingClientRect();
      const sc = scroller.getBoundingClientRect();
      const m = memRow.getBoundingClientRect();
      const c = cacheRow.getBoundingClientRect();
      const p = cpu.getBoundingClientRect();
      const table = cacheRow.parentElement?.getBoundingClientRect() ?? c;

      const cpuX = p.right - b.left;
      const cpuY = p.top + p.height / 2 - b.top;
      const cacheY = c.top + c.height / 2 - b.top;
      const cacheL = c.left - b.left;
      const cacheR = c.right - b.left;
      const memX = m.left - b.left;
      const memY = Math.min(Math.max(m.top + m.height / 2, sc.top), sc.bottom) - b.top;

      const data = STATUS_COLORS[status].arrow;
      const request: Segment = { d: curve(cpuX, cpuY - 6, cacheL, cacheY - 6), color: REQUEST_COLOR, begin: 0 };
      const cacheToCpu = (begin: number): Segment => ({ d: curve(cacheL, cacheY + 6, cpuX, cpuY + 6), color: data, begin });
      const memToCache: Segment = { d: curve(memX, memY, cacheR, cacheY), color: data, begin: SEG };

      if (status === "hit") {
        setSegments([request, cacheToCpu(SEG)]);
      } else if (readPolicy === "LT") {
        // The word goes straight from memory to the CPU, routed around the bottom of the cache table.
        const gapX = (cacheR + memX) / 2;
        const below = Math.max(table.bottom, p.bottom) - b.top + 24;
        const cpuMidX = p.left + p.width / 2 - b.left;
        const memToCpu: Segment = {
          d: `M ${memX} ${memY} H ${gapX} V ${below} H ${cpuMidX} V ${p.bottom - b.top}`,
          color: data,
          begin: SEG,
        };
        setSegments([request, memToCache, memToCpu]);
      } else {
        setSegments([request, memToCache, cacheToCpu(2 * SEG)]);
      }
    };
    draw();
    scroller.addEventListener("scroll", draw);
    window.addEventListener("resize", draw);
    return () => {
      scroller.removeEventListener("scroll", draw);
      window.removeEventListener("resize", draw);
    };
  }, [block, cacheLine, status, readPolicy]);

  return (
    <svg ref={svgRef} className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
      <defs>
        {segments.map((seg, i) => (
          <marker key={i} id={`access-arrow-head-${i}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill={seg.color} />
          </marker>
        ))}
      </defs>
      {segments.map((seg, i) => (
        <g key={i} visibility="hidden">
          <set attributeName="visibility" to="visible" begin={`${seg.begin}s`} fill="freeze" />
          <path d={seg.d} fill="none" stroke={seg.color} strokeWidth="3" pathLength={1} strokeDasharray="1" strokeDashoffset="1" markerEnd={`url(#access-arrow-head-${i})`}>
            <animate attributeName="stroke-dashoffset" from="1" to="0" begin={`${seg.begin}s`} dur={`${SEG}s`} fill="freeze" />
          </path>
          {/* the block number travelling along the arrow */}
          <g>
            <rect x="-14" y="-10" width="28" height="20" rx="4" fill={seg.color} />
            <text textAnchor="middle" dominantBaseline="central" fill="white" fontSize="12" fontWeight="bold">
              {block}
            </text>
            <animateMotion begin={`${seg.begin}s`} dur={`${SEG}s`} fill="freeze" path={seg.d} />
          </g>
        </g>
      ))}
    </svg>
  );
}
