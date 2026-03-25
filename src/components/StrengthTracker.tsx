"use client";

import { useState, useEffect } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { EXERCISES, SEED, getUnit } from "@/data/seed";
import type { DayLog } from "@/data/seed";
import Link from "next/link";

const EXERCISE_COLORS = [
  "#E8453C", "#34D399", "#F59E0B", "#3B82F6", "#A855F7",
  "#EC4899", "#06B6D4", "#F97316",
];

const SET_COLORS = ["#60A5FA", "#FBBF24", "#F87171"];


const formatDate = (d: string) => {
  if (!d) return "";
  const [, m, day] = d.split("-");
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return `${months[parseInt(m) - 1]} ${parseInt(day)}`;
};

const formatDateFull = (d: string) => {
  if (!d) return "";
  const [, m, day] = d.split("-");
  const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const dt = new Date(d + "T12:00:00");
  const days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  return `${days[dt.getDay()]}, ${months[parseInt(m) - 1]} ${parseInt(day)}`;
};

/* eslint-disable @typescript-eslint/no-explicit-any */
const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  const unit = payload[0]?.payload?.unit || "lbs";
  return (
    <div style={{
      background: "rgba(15,15,20,0.95)", backdropFilter: "blur(12px)",
      border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14,
      padding: "14px 18px", minWidth: 160, boxShadow: "0 20px 40px rgba(0,0,0,0.4)",
    }}>
      <div style={{ fontSize: 10, fontWeight: 600, color: "rgba(255,255,255,0.35)", letterSpacing: 2, marginBottom: 12, textTransform: "uppercase" }}>{formatDate(label)}</div>
      {[...payload].reverse().map((p: any) => {
        const si = parseInt(p.dataKey.replace("s", ""));
        const reps = p.payload[`r${si}`];
        const full = reps >= 10;
        return (
          <div key={si} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <div style={{ width: 3, height: 20, borderRadius: 2, background: p.color }} />
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#fff", letterSpacing: -0.3 }}>{p.value} <span style={{ fontSize: 10, fontWeight: 500, color: "rgba(255,255,255,0.4)" }}>{unit}</span></div>
              <div style={{ fontSize: 10, fontWeight: 600, color: full ? "#34D399" : "#F87171", marginTop: 1 }}>{reps} reps</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const CustomDot = ({ cx, cy, payload, dataKey, stroke }: any) => {
  const si = parseInt(dataKey.replace("s", "")) - 1;
  const reps = payload[`r${si + 1}`];
  const full = reps >= 10;
  return (
    <g>
      <circle cx={cx} cy={cy} r={5} fill="#0f0f14" stroke={stroke} strokeWidth={2.5} />
      {!full && <circle cx={cx} cy={cy} r={2} fill="#F87171" />}
    </g>
  );
};
/* eslint-enable @typescript-eslint/no-explicit-any */

const GrainOverlay = () => (
  <div style={{
    position: "fixed", top: 0, left: 0, right: 0, bottom: 0, pointerEvents: "none", zIndex: 1000, opacity: 0.03,
    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
  }} />
);

export default function StrengthTracker() {
  const [data, setData] = useState<DayLog>({});
  const [exercises] = useState(EXERCISES);
  const [selected, setSelected] = useState(EXERCISES[0]);
  const [loading, setLoading] = useState(true);
  const [isWide, setIsWide] = useState(false);

  useEffect(() => {
    setIsWide(window.innerWidth >= 800);
    const h = () => setIsWide(window.innerWidth >= 800);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);

  useEffect(() => {
    setData(SEED);
    setLoading(false);
  }, []);


  const getExerciseData = () => {
    const result: { date: string; sets: { w: number; r: number }[]; max: number }[] = [];
    for (const date of Object.keys(data).sort()) {
      const entry = data[date].find((d) => d.exercise === selected);
      if (entry) result.push({ date, sets: entry.sets, max: Math.max(...entry.sets.map((s) => s.w)) });
    }
    return result;
  };

  const exerciseData = getExerciseData();
  const unit = getUnit(selected);
  const chartData = exerciseData.map((d) => ({
    date: d.date,
    s1: d.sets[0]?.w || 0, r1: d.sets[0]?.r || 0,
    s2: d.sets[1]?.w || 0, r2: d.sets[1]?.r || 0,
    s3: d.sets[2]?.w || 0, r3: d.sets[2]?.r || 0,
    unit,
  }));

  const ci = exercises.indexOf(selected);
  const accent = EXERCISE_COLORS[ci >= 0 ? ci % EXERCISE_COLORS.length : 0];

  const progress = exerciseData.length >= 2 ? (() => {
    const diff = exerciseData[exerciseData.length - 1].max - exerciseData[0].max;
    return { diff, pct: exerciseData[0].max > 0 ? ((diff / exerciseData[0].max) * 100).toFixed(0) : "0" };
  })() : null;

  const readyToIncrease = exerciseData.length >= 2 && (() => {
    const last = exerciseData[exerciseData.length - 1];
    const prev = exerciseData[exerciseData.length - 2];
    const lastTop = last.sets[last.sets.length - 1];
    const prevTop = prev.sets[prev.sets.length - 1];
    return lastTop && prevTop && lastTop.w === prevTop.w && lastTop.r >= 10 && prevTop.r >= 10;
  })();

  const totalSessions = Object.keys(data).length;
  const totalVolume = Object.values(data).flat().reduce((sum, ex) => sum + ex.sets.reduce((s, set) => s + set.w * set.r, 0), 0);

  if (loading) return (
    <div style={{ background: "#0c0c10", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ color: "rgba(255,255,255,0.2)", fontSize: 13, letterSpacing: 4, textTransform: "uppercase" }}>Loading</div>
    </div>
  );

  return (
    <div style={{
      minHeight: "100vh", color: "#E8E8EC", position: "relative",
      fontFamily: "'Inter', 'SF Pro Display', -apple-system, sans-serif",
      background: "linear-gradient(165deg, #0c0c10 0%, #0f0f18 40%, #12101c 100%)",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet" />
      <GrainOverlay />

      {/* Hero Header */}
      <div style={{
        padding: isWide ? "48px 48px 36px" : "32px 20px 24px",
        borderBottom: "1px solid rgba(255,255,255,0.04)",
      }}>
        <div style={{ maxWidth: 1080, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: isWide ? "flex-end" : "flex-start", flexDirection: isWide ? "row" : "column", gap: 16 }}>
            <div>
              <div style={{ marginBottom: 8 }}>
                <Link href="/recovery" style={{ fontSize: 10, fontWeight: 600, letterSpacing: 2, color: "#0c0c10", textDecoration: "none", textTransform: "uppercase", fontFamily: "'Space Mono', monospace", background: "#A855F7", padding: "4px 12px", borderRadius: 20 }}>Recovery →</Link>
              </div>
              <h1 style={{ fontSize: isWide ? 44 : 32, fontWeight: 900, margin: 0, letterSpacing: -1.5, lineHeight: 1, color: "#fff" }}>
                Strength<br />
                <span style={{ color: "rgba(255,255,255,0.15)" }}>Tracker</span>
              </h1>
            </div>
            <div style={{ display: "flex", gap: isWide ? 28 : 16 }}>
              {[
                { label: "Sessions", value: String(totalSessions) },
                { label: "Exercises", value: String(exercises.length) },
                { label: "Total Vol.", value: `${(totalVolume / 1000).toFixed(1)}k` },
              ].map((stat) => (
                <div key={stat.label} style={{ textAlign: isWide ? "right" : "left" }}>
                  <div style={{ fontSize: isWide ? 28 : 22, fontWeight: 800, color: "#fff", letterSpacing: -1, fontFamily: "'Space Mono', monospace" }}>{stat.value}</div>
                  <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: 2, color: "rgba(255,255,255,0.25)", textTransform: "uppercase" }}>{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div style={{
        maxWidth: 1080, margin: "0 auto",
        padding: isWide ? "28px 48px 60px" : "20px 16px 60px",
        display: isWide ? "flex" : "block",
        gap: 32, alignItems: "flex-start",
      }}>

        {/* Sidebar */}
        <div style={isWide ? { width: 220, flexShrink: 0, position: "sticky", top: 28 } : { marginBottom: 20 }}>
          <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: 3, color: "rgba(255,255,255,0.2)", marginBottom: 10, textTransform: "uppercase" }}>Exercises</div>
          {isWide ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {exercises.map((ex, i) => {
                const isActive = selected === ex;
                const c = EXERCISE_COLORS[i % EXERCISE_COLORS.length];
                const count = Object.values(data).filter(day => day.some(d => d.exercise === ex)).length;
                return (
                  <button key={ex} onClick={() => setSelected(ex)} style={{
                    display: "flex", alignItems: "center", gap: 12, padding: "10px 14px",
                    borderRadius: 10, border: "none", fontSize: 12, fontWeight: isActive ? 700 : 500,
                    cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s",
                    background: isActive ? "rgba(255,255,255,0.06)" : "transparent",
                    color: isActive ? "#fff" : "rgba(255,255,255,0.35)",
                  }}>
                    <div style={{
                      width: 4, height: isActive ? 20 : 4, borderRadius: 2,
                      background: isActive ? c : "rgba(255,255,255,0.1)",
                      transition: "all 0.2s",
                    }} />
                    <span style={{ flex: 1, textAlign: "left" }}>{ex}</span>
                    {count > 0 && <span style={{ fontSize: 9, fontFamily: "'Space Mono', monospace", opacity: 0.4 }}>{count}</span>}
                  </button>
                );
              })}
            </div>
          ) : (
            <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 8, WebkitOverflowScrolling: "touch" }}>
              {exercises.map((ex, i) => {
                const isActive = selected === ex;
                const c = EXERCISE_COLORS[i % EXERCISE_COLORS.length];
                return (
                  <button key={ex} onClick={() => setSelected(ex)} style={{
                    flexShrink: 0, padding: "8px 14px",
                    borderRadius: 20, border: "none", fontSize: 11, fontWeight: isActive ? 700 : 500,
                    cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap",
                    background: isActive ? "rgba(255,255,255,0.06)" : "transparent",
                    color: isActive ? "#fff" : "rgba(255,255,255,0.35)",
                    borderBottom: isActive ? `2px solid ${c}` : "2px solid transparent",
                  }}>
                    {ex}
                  </button>
                );
              })}
            </div>
          )}

          {/* Set Legend - desktop only */}
          {isWide && (
            <div style={{
              marginTop: 20, padding: "14px 16px",
              background: "rgba(255,255,255,0.02)", borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.04)",
            }}>
              <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: 2, color: "rgba(255,255,255,0.2)", marginBottom: 10 }}>LEGEND</div>
              {["Set 1", "Set 2", "Set 3"].map((l, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                  <div style={{ width: 16, height: 2, borderRadius: 1, background: SET_COLORS[i] }} />
                  <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", fontWeight: 500 }}>{l}</span>
                </div>
              ))}
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10, paddingTop: 10, borderTop: "1px solid rgba(255,255,255,0.04)" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", border: "2px solid #F87171", boxSizing: "border-box" }} />
                <span style={{ fontSize: 10, color: "rgba(255,255,255,0.25)" }}>Under 10 reps</span>
              </div>
            </div>
          )}

        </div>

        {/* Main Content */}
        <div style={{ flex: 1, minWidth: 0 }}>

          {/* Progress */}
          {progress && progress.diff !== 0 && (
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              padding: "8px 16px", borderRadius: 100, marginBottom: 20,
              background: progress.diff > 0 ? "rgba(52,211,153,0.08)" : "rgba(248,113,113,0.08)",
              border: `1px solid ${progress.diff > 0 ? "rgba(52,211,153,0.15)" : "rgba(248,113,113,0.15)"}`,
            }}>
              <span style={{ fontSize: 14 }}>{progress.diff > 0 ? "\u2191" : "\u2193"}</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: progress.diff > 0 ? "#34D399" : "#F87171" }}>
                {progress.diff > 0 ? "+" : ""}{progress.diff}{unit} peak ({progress.diff > 0 ? "+" : ""}{progress.pct}%)
              </span>
            </div>
          )}

          {/* Exercise Title */}
          <div style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: isWide ? 28 : 22, fontWeight: 800, margin: "0 0 4px", letterSpacing: -0.5, color: "#fff" }}>{selected}</h2>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 11, color: "rgba(255,255,255,0.25)", fontWeight: 500 }}>
                {exerciseData.length} session{exerciseData.length !== 1 ? "s" : ""} logged
              </span>
              {readyToIncrease && (
                <span style={{
                  fontSize: 10, fontWeight: 700, color: "#34D399", letterSpacing: 1,
                  background: "rgba(52,211,153,0.1)", padding: "3px 10px", borderRadius: 20,
                  border: "1px solid rgba(52,211,153,0.2)",
                }}>
                  READY TO INCREASE
                </span>
              )}
            </div>
          </div>

          {/* Chart */}
          {chartData.length > 0 && (() => {
            const allWeights = chartData.flatMap(d => [d.s1, d.s2, d.s3]).filter(v => v > 0);
            const minW = Math.min(...allWeights);
            const maxW = Math.max(...allWeights);
            const yMin = Math.max(0, Math.floor((minW - 2) / 5) * 5);
            const yMax = Math.ceil((maxW + 2) / 5) * 5;
            const yTicks: number[] = [];
            for (let v = yMin; v <= yMax; v += 5) yTicks.push(v);
            return (
            <div style={{
              background: "rgba(255,255,255,0.02)", borderRadius: 16,
              padding: isWide ? "24px 20px 16px" : "16px 8px 8px",
              marginBottom: 28, border: "1px solid rgba(255,255,255,0.04)",
            }}>
              <ResponsiveContainer width="100%" height={isWide ? 280 : 220}>
                <LineChart data={chartData} margin={{ top: 10, right: 15, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="date" tickFormatter={formatDate} stroke="transparent"
                    tick={{ fill: "rgba(255,255,255,0.2)", fontSize: 10, fontFamily: "'Space Mono', monospace" }} />
                  <YAxis stroke="transparent"
                    tick={{ fill: "rgba(255,255,255,0.2)", fontSize: 10, fontFamily: "'Space Mono', monospace" }}
                    domain={[yMin, yMax]}
                    ticks={yTicks} />
                  <Tooltip content={<CustomTooltip />} />
                  {[0, 1, 2].map((i) => (
                    <Line key={i} type="monotone" dataKey={`s${i + 1}`} name={`Set ${i + 1}`}
                      stroke={SET_COLORS[i]} strokeWidth={2}
                      dot={<CustomDot />}
                      activeDot={{ r: 6, stroke: SET_COLORS[i], strokeWidth: 2, fill: "#0f0f14" }}
                      connectNulls />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
            );
          })()}

          {/* Sessions */}
          <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: 3, color: "rgba(255,255,255,0.2)", marginBottom: 14, textTransform: "uppercase" }}>Session History</div>
          {exerciseData.length === 0 ? (
            <div style={{
              textAlign: "center", padding: "48px 20px", color: "rgba(255,255,255,0.15)", fontSize: 13,
              background: "rgba(255,255,255,0.02)", borderRadius: 16, border: "1px solid rgba(255,255,255,0.04)",
            }}>
              No data yet
            </div>
          ) : (
            <div style={isWide ? { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 12 } : { display: "flex", flexDirection: "column", gap: 10 }}>
              {exerciseData.map((day) => (
                <div key={day.date} style={{
                  background: "rgba(255,255,255,0.02)", borderRadius: 16,
                  padding: isWide ? 24 : 18, border: "1px solid rgba(255,255,255,0.04)",
                  position: "relative", overflow: "hidden",
                }}>
                  <div style={{
                    position: "absolute", top: -30, right: -30, width: 80, height: 80,
                    borderRadius: "50%", background: accent, opacity: 0.04, filter: "blur(25px)",
                  }} />

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18, position: "relative" }}>
                    <div>
                      <div style={{ fontSize: isWide ? 14 : 13, fontWeight: 700, color: "#fff", letterSpacing: -0.2 }}>
                        {formatDateFull(day.date)}
                      </div>
                      <div style={{ fontSize: 10, color: "rgba(255,255,255,0.2)", marginTop: 2, fontFamily: "'Space Mono', monospace" }}>
                        Vol: {day.sets.reduce((sum, s) => sum + s.w * s.r, 0).toLocaleString()} {unit}
                      </div>
                    </div>
                    <div style={{
                      fontSize: 20, fontWeight: 800, color: accent, fontFamily: "'Space Mono', monospace",
                      letterSpacing: -1,
                    }}>
                      {day.max}<span style={{ fontSize: 10, fontWeight: 500, color: "rgba(255,255,255,0.2)", marginLeft: 2 }}>{unit}</span>
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: isWide ? 10 : 8 }}>
                    {day.sets.map((s, si) => {
                      const isMax = s.w === day.max;
                      const full = s.r >= 10;
                      return (
                        <div key={si} style={{
                          background: "rgba(0,0,0,0.3)", borderRadius: 14, padding: isWide ? "18px 12px" : "14px 10px",
                          textAlign: "center", position: "relative", overflow: "hidden",
                        }}>
                          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: SET_COLORS[si], opacity: 0.6 }} />
                          <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: 2, color: SET_COLORS[si], marginBottom: 10, opacity: 0.7 }}>
                            S{si + 1}
                          </div>
                          <div style={{ marginBottom: 10 }}>
                            <span style={{
                              fontSize: isWide ? 30 : 24, fontWeight: 900, letterSpacing: -1,
                              color: isMax ? "#fff" : "rgba(255,255,255,0.7)",
                              fontFamily: "'Space Mono', monospace",
                            }}>{s.w}</span>
                          </div>
                          <div style={{
                            fontSize: 11, fontWeight: 700, padding: "4px 0", borderRadius: 6,
                            color: full ? "#34D399" : "#F87171",
                            background: full ? "rgba(52,211,153,0.08)" : "rgba(248,113,113,0.08)",
                          }}>
                            {s.r} reps
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
