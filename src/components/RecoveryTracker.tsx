"use client";

import { useState, useEffect } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from "recharts";
import { SEED, SLEEP_SEED } from "@/data/seed";
import Link from "next/link";

const formatDate = (d: string) => {
  if (!d) return "";
  const [, m, day] = d.split("-");
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return `${months[parseInt(m) - 1]} ${parseInt(day)}`;
};

const GrainOverlay = () => (
  <div style={{
    position: "fixed", top: 0, left: 0, right: 0, bottom: 0, pointerEvents: "none", zIndex: 1000, opacity: 0.03,
    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
  }} />
);

export default function RecoveryTracker() {
  const [isWide, setIsWide] = useState(false);

  useEffect(() => {
    setIsWide(window.innerWidth >= 800);
    const h = () => setIsWide(window.innerWidth >= 800);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);

  const workoutDates = Object.keys(SEED).sort();
  const sleepData = Object.keys(SLEEP_SEED).sort().map(date => ({
    date,
    hours: SLEEP_SEED[date],
  }));

  // Rest days between sessions
  const restDays: { from: string; to: string; days: number }[] = [];
  for (let i = 1; i < workoutDates.length; i++) {
    const prev = new Date(workoutDates[i - 1] + "T12:00:00");
    const curr = new Date(workoutDates[i] + "T12:00:00");
    const diff = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24)) - 1;
    restDays.push({ from: workoutDates[i - 1], to: workoutDates[i], days: diff });
  }

  // Days since last session
  const today = new Date("2026-03-25T12:00:00");
  const lastSession = workoutDates.length > 0 ? new Date(workoutDates[workoutDates.length - 1] + "T12:00:00") : null;
  const daysSinceLast = lastSession ? Math.round((today.getTime() - lastSession.getTime()) / (1000 * 60 * 60 * 24)) : null;

  const avgSleep = sleepData.length > 0 ? (sleepData.reduce((s, d) => s + d.hours, 0) / sleepData.length) : 0;
  const avgRest = restDays.length > 0 ? (restDays.reduce((s, d) => s + d.days, 0) / restDays.length) : 0;

  const getSleepColor = (hrs: number) => {
    if (hrs >= 7) return "#34D399";
    if (hrs >= 6) return "#FBBF24";
    return "#F87171";
  };

  /* eslint-disable @typescript-eslint/no-explicit-any */
  const SleepTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    const hrs = payload[0].value;
    return (
      <div style={{
        background: "rgba(15,15,20,0.95)", backdropFilter: "blur(12px)",
        border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14,
        padding: "14px 18px", boxShadow: "0 20px 40px rgba(0,0,0,0.4)",
      }}>
        <div style={{ fontSize: 10, fontWeight: 600, color: "rgba(255,255,255,0.35)", letterSpacing: 2, marginBottom: 8, textTransform: "uppercase" }}>{formatDate(label)}</div>
        <div style={{ fontSize: 20, fontWeight: 800, color: getSleepColor(hrs), fontFamily: "'Space Mono', monospace" }}>
          {hrs}<span style={{ fontSize: 11, fontWeight: 500, color: "rgba(255,255,255,0.3)", marginLeft: 4 }}>hrs</span>
        </div>
      </div>
    );
  };
  /* eslint-enable @typescript-eslint/no-explicit-any */

  return (
    <div style={{
      minHeight: "100vh", color: "#E8E8EC", position: "relative",
      fontFamily: "'Inter', 'SF Pro Display', -apple-system, sans-serif",
      background: "linear-gradient(165deg, #0c0c10 0%, #0f0f18 40%, #12101c 100%)",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet" />
      <GrainOverlay />

      {/* Header */}
      <div style={{
        padding: isWide ? "48px 48px 36px" : "32px 20px 24px",
        borderBottom: "1px solid rgba(255,255,255,0.04)",
      }}>
        <div style={{ maxWidth: 800, margin: "0 auto" }}>
          <Link href="/" style={{ fontSize: 10, fontWeight: 600, letterSpacing: 3, color: "rgba(255,255,255,0.25)", textDecoration: "none", textTransform: "uppercase", display: "inline-block", marginBottom: 12 }}>
            ← Strength Log
          </Link>
          <h1 style={{ fontSize: isWide ? 44 : 32, fontWeight: 900, margin: 0, letterSpacing: -1.5, lineHeight: 1, color: "#fff" }}>
            Recovery<br />
            <span style={{ color: "rgba(255,255,255,0.15)" }}>Tracker</span>
          </h1>

          {/* Stats */}
          <div style={{ display: "flex", gap: isWide ? 28 : 16, marginTop: 20 }}>
            {[
              { label: "Avg Sleep", value: `${avgSleep.toFixed(1)}h`, color: getSleepColor(avgSleep) },
              { label: "Avg Rest", value: `${avgRest.toFixed(1)}d`, color: "#A855F7" },
              { label: "Since Last", value: daysSinceLast !== null ? `${daysSinceLast}d` : "-", color: daysSinceLast !== null && daysSinceLast >= 3 ? "#F87171" : "#34D399" },
            ].map((stat) => (
              <div key={stat.label}>
                <div style={{ fontSize: isWide ? 28 : 22, fontWeight: 800, color: stat.color, letterSpacing: -1, fontFamily: "'Space Mono', monospace" }}>{stat.value}</div>
                <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: 2, color: "rgba(255,255,255,0.25)", textTransform: "uppercase" }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 800, margin: "0 auto", padding: isWide ? "28px 48px 60px" : "20px 16px 60px" }}>

        {/* Sleep Chart */}
        <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: 3, color: "rgba(255,255,255,0.2)", marginBottom: 14, textTransform: "uppercase" }}>Sleep Hours</div>
        <div style={{
          background: "rgba(255,255,255,0.02)", borderRadius: 16,
          padding: isWide ? "24px 20px 16px" : "16px 12px 8px",
          border: "1px solid rgba(255,255,255,0.04)", marginBottom: 28,
        }}>
          <ResponsiveContainer width="100%" height={isWide ? 240 : 200}>
            <BarChart data={sleepData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
              <XAxis dataKey="date" tickFormatter={formatDate} stroke="transparent"
                tick={{ fill: "rgba(255,255,255,0.2)", fontSize: 10, fontFamily: "'Space Mono', monospace" }} />
              <YAxis stroke="transparent" domain={[0, 10]}
                tick={{ fill: "rgba(255,255,255,0.2)", fontSize: 10, fontFamily: "'Space Mono', monospace" }}
                ticks={[0, 2, 4, 6, 8, 10]} />
              <ReferenceLine y={7} stroke="rgba(52,211,153,0.2)" strokeDasharray="4 4" label={{ value: "7h goal", position: "right", fill: "rgba(52,211,153,0.3)", fontSize: 9 }} />
              <Tooltip content={<SleepTooltip />} cursor={false} />
              <Bar dataKey="hours" radius={[8, 8, 0, 0]} maxBarSize={36}
                fill="#3B82F6"
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                shape={(props: any) => {
                  const { x, y, width, height, payload } = props;
                  return <rect x={x} y={y} width={width} height={height} rx={8} ry={8} fill={getSleepColor(payload.hours)} opacity={0.8} />;
                }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Sleep Cards */}
        <div style={{ display: "grid", gridTemplateColumns: isWide ? "repeat(3, 1fr)" : "repeat(3, 1fr)", gap: 10, marginBottom: 32 }}>
          {sleepData.map((d) => (
            <div key={d.date} style={{
              background: "rgba(255,255,255,0.02)", borderRadius: 14,
              padding: isWide ? "18px 16px" : "14px 10px",
              border: "1px solid rgba(255,255,255,0.04)", textAlign: "center",
              position: "relative", overflow: "hidden",
            }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: getSleepColor(d.hours), opacity: 0.6 }} />
              <div style={{ fontSize: 10, fontWeight: 600, color: "rgba(255,255,255,0.3)", letterSpacing: 1, marginBottom: 8, fontFamily: "'Space Mono', monospace" }}>
                {formatDate(d.date)}
              </div>
              <div style={{ fontSize: isWide ? 28 : 22, fontWeight: 900, color: getSleepColor(d.hours), fontFamily: "'Space Mono', monospace", letterSpacing: -1 }}>
                {d.hours}<span style={{ fontSize: 11, fontWeight: 500, color: "rgba(255,255,255,0.2)" }}>h</span>
              </div>
            </div>
          ))}
        </div>

        {/* Rest Days */}
        <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: 3, color: "rgba(255,255,255,0.2)", marginBottom: 14, textTransform: "uppercase" }}>Rest Days Between Sessions</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 32 }}>
          {restDays.map((r, i) => (
            <div key={i} style={{
              background: "rgba(255,255,255,0.02)", borderRadius: 14,
              padding: isWide ? "20px 24px" : "16px 16px",
              border: "1px solid rgba(255,255,255,0.04)",
              display: "flex", justifyContent: "space-between", alignItems: "center",
            }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#fff" }}>
                  {formatDate(r.from)} → {formatDate(r.to)}
                </div>
                <div style={{ fontSize: 10, color: "rgba(255,255,255,0.2)", marginTop: 2 }}>
                  Between sessions
                </div>
              </div>
              <div style={{
                fontSize: 24, fontWeight: 800, fontFamily: "'Space Mono', monospace",
                color: r.days <= 1 ? "#FBBF24" : r.days <= 2 ? "#34D399" : "#F87171",
                letterSpacing: -1,
              }}>
                {r.days}<span style={{ fontSize: 11, fontWeight: 500, color: "rgba(255,255,255,0.2)", marginLeft: 2 }}>days</span>
              </div>
            </div>
          ))}
        </div>

        {/* Days since last */}
        {daysSinceLast !== null && (
          <>
            <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: 3, color: "rgba(255,255,255,0.2)", marginBottom: 14, textTransform: "uppercase" }}>Current Status</div>
            <div style={{
              background: "rgba(255,255,255,0.02)", borderRadius: 16,
              padding: isWide ? "28px 24px" : "20px 16px",
              border: "1px solid rgba(255,255,255,0.04)", textAlign: "center",
            }}>
              <div style={{
                fontSize: isWide ? 48 : 36, fontWeight: 900, fontFamily: "'Space Mono', monospace",
                color: daysSinceLast >= 3 ? "#F87171" : daysSinceLast >= 2 ? "#FBBF24" : "#34D399",
                letterSpacing: -2,
              }}>
                {daysSinceLast}
              </div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", fontWeight: 500, marginTop: 4 }}>
                days since last session
              </div>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.15)", marginTop: 8 }}>
                Last: {formatDate(workoutDates[workoutDates.length - 1])}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
