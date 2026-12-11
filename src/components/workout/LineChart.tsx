'use client'
import { useState } from "react";
import { parseKey } from "@/lib/date";

export interface Point { date: string; value: number }

const W = 520, H = 220, L = 44, R = 16, T = 16, B = 30;
const fmt = (d: string) => parseKey(d).toLocaleDateString('en', { month: 'short', day: 'numeric'});
const round = (n: number) => Math.round(n * 10) / 10;
const niceMax = (m: number) => {
    const p = 10 ** Math.floor(Math.log10(m));
    return Math.ceil(m / p) * p;
};

/** Expects at least one point, sorted by date, all values above 0. */
export function LineChart({ points, label }: { points: Point[]; label: string }) {
    const[hover, setHover] = useState<number | null>(null);

    const t = points.map((p) => parseKey(p.date).getTime());
    const t0 = t[0];
    const t1 = t[t.length - 1];
    const yMax = niceMax(Math.max(...points.map((p) => p.value)));
    // x follows real time, so a two-week gap looks like a gap.
    const x = (i: number) => (t1 === t0 ? (L + W - R) / 2 : L + ((t[i] - t0) / (t1 - t0)) * (W - L - R));
    const y = (v: number) => H - B - (v / yMax) * (H - T - B);
    const shown = points[hover ?? points.length - 1];
    
    return (
        <div>
            <p className="mb-2 h-5 text-sm text-muted">
                {fmt(shown.date)}: <span className="font-serif text-fg">{round(shown.value)}</span> {label}
            </p>
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${label} over time`} onMouseLeave={() => setHover(null)}>
                {[0, 0.5, 1].map((f) => (
                    <g key={f}>
                        <line x1={L} x2={W - R} y1={y(yMax * f)} y2={y(yMax * f)} stroke="var(--paper-line)" />
                        <text x={L - 8} y={y(yMax * f) + 3} textAnchor="end" fontSize="10" fill="var(--muted)">{round(yMax * f)}</text> 
                    </g>
                ))}
                <text x={L} y={H - 8} fontSize="10" fill="var(--muted)">{fmt(points[0].date)}</text>
                {points.length > 1 && (
                    <text x={W - R} y={H -8} textAnchor="end" fontSize="10" fill="var(--muted)">{fmt(points[points.length - 1].date)}</text>
                )}

                <polyline
                    points={points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')}
                    fill="none" stroke="var(--fg)" strokeWidth="1.5" strokeLinejoin="round"
                />
                {points.map((p, i) => (
                    <g key={p.date}>
                        <circle cx={x(i)} cy={y(p.value)} r={hover === i ? 5 : 3.5} fill="var(--fg)" style={{ transition: 'r 150ms' }} />
                        {/* a larger invisble target, so the dots are easy to hit */}
                        <circle cx={x(i)} cy={y(p.value)} r={14} fill="transparent" onMouseEnter={() => setHover(i)}/>
                    </g>
                ))}
            </svg>
        </div>
    );
}