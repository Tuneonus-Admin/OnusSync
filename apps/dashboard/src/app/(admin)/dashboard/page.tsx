"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Inbox, PhoneCall, Sparkles } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  formatDateTime, statusLabel, useDashboardCharts, useDashboardStats, useDashboardTrend, useLeads,
  type Slice, type TrendRange,
} from "@/lib/leads";
import styles from "./dashboard.module.css";

const RANGES: { value: TrendRange; label: string }[] = [
  { value: "7days", label: "7 days" },
  { value: "30days", label: "30 days" },
  { value: "yearly", label: "12 months" },
];

// Recharts draws SVG attributes, so read the theme token values at runtime.
function useTokens(names: string[]) {
  const [values, setValues] = useState<Record<string, string>>({});
  const key = names.join(",");
  useEffect(() => {
    const css = getComputedStyle(document.documentElement);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads CSS tokens once after mount (no SSR access)
    setValues(Object.fromEntries(key.split(",").map((n) => [n, css.getPropertyValue(n).trim()])));
  }, [key]);
  return values;
}

export default function DashboardPage() {
  const [range, setRange] = useState<TrendRange>("7days");
  const stats = useDashboardStats();
  const charts = useDashboardCharts();
  const trend = useDashboardTrend(range);
  const recent = useLeads({ page: 1, limit: 6, status: "", source: "", pagePath: "", searchTerm: "", sortBy: "newest" });
  const t = useTokens(["--accent-color", "--border-color", "--text-muted", "--card-bg"]);
  const s = stats.data;

  const kpis = [
    { label: "Total leads", value: s?.total, hint: "All time", icon: Inbox },
    { label: "New", value: s?.new, hint: "Waiting for a reply", icon: Sparkles },
    { label: "Response rate", value: s && `${s.responseRate}%`, hint: "Contacted or converted", icon: PhoneCall },
    { label: "Conversion rate", value: s && `${s.conversionRate}%`, hint: "Converted leads", icon: CheckCircle2 },
  ];

  return (
    <>
      <section className={styles.kpis}>
        {kpis.map(({ label, value, hint, icon: Icon }) => (
          <div key={label} className={`card ${styles.kpi}`}>
            <span className={styles.kpiIcon}><Icon size={20} /></span>
            <div>
              <p className="muted">{label}</p>
              {stats.isLoading ? <div className={`skeleton ${styles.kpiSkeleton}`} /> : <p className={styles.kpiValue}>{value ?? 0}</p>}
              <p className={styles.hint}>{hint}</p>
            </div>
          </div>
        ))}
      </section>

      <section className={styles.grid}>
        <div className={`card ${styles.wide}`}>
          <div className={styles.cardHead}>
            <h2>Leads over time</h2>
            <div className={styles.segment} role="group" aria-label="Range">
              {RANGES.map((r) => (
                <button key={r.value} type="button" aria-pressed={range === r.value}
                  className={range === r.value ? styles.segOn : ""} onClick={() => setRange(r.value)}>
                  {r.label}
                </button>
              ))}
            </div>
          </div>
          <div className={styles.chart}>
            {trend.isLoading || !t["--accent-color"] ? <div className={`skeleton ${styles.fill}`} /> : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trend.data ?? []} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="leadFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={t["--accent-color"]} stopOpacity={0.35} />
                      <stop offset="100%" stopColor={t["--accent-color"]} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={t["--border-color"]} vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: t["--text-muted"], fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: t["--text-muted"], fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: t["--card-bg"], border: `1px solid ${t["--border-color"]}`, borderRadius: 8 }} />
                  <Area type="monotone" dataKey="submissions" name="Leads" stroke={t["--accent-color"]} strokeWidth={2} fill="url(#leadFill)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="card">
          <div className={styles.cardHead}><h2>By status</h2></div>
          <Bars loading={charts.isLoading} total={s?.total ?? 0}
            rows={(charts.data?.statusDistribution ?? []).map((d) => ({ name: d.name, count: d.value }))} />
        </div>

        <div className="card">
          <div className={styles.cardHead}><h2>By source</h2></div>
          <Bars loading={charts.isLoading} rows={charts.data?.sourceBreakdown ?? []} />
        </div>

        <div className="card">
          <div className={styles.cardHead}><h2>Top pages</h2></div>
          <Bars loading={charts.isLoading} rows={charts.data?.pageBreakdown ?? []} />
        </div>

        <div className="card">
          <div className={styles.cardHead}><h2>Email alerts</h2></div>
          <Bars loading={charts.isLoading} total={s?.total ?? 0}
            rows={(charts.data?.emailAlerts ?? []).map((d) => ({ name: d.name, count: d.value }))} />
        </div>
      </section>

      <section className="card">
        <div className={styles.cardHead}>
          <h2>Latest leads</h2>
          <Link href="/leads" className={styles.link}>All leads <ArrowRight size={16} /></Link>
        </div>
        {recent.isLoading ? <div className={`skeleton ${styles.listSkeleton}`} /> : (
          <ul className={styles.recent}>
            {(recent.data?.data ?? []).map((l) => (
              <li key={l.id}>
                <span className={styles.avatar} aria-hidden>{l.name.charAt(0).toUpperCase()}</span>
                <div className={styles.recentMain}>
                  <strong>{l.name}</strong>
                  <span className="muted">{l.email} · {l.mobile}</span>
                </div>
                <span className={`badge badge-${l.status}`}>{statusLabel(l.status)}</span>
                <span className={`muted ${styles.date}`}>{formatDateTime(l.createdAt)}</span>
              </li>
            ))}
            {recent.data?.data.length === 0 && <li className="muted">No leads yet.</li>}
          </ul>
        )}
      </section>
    </>
  );
}

function Bars({ rows, loading, total }: { rows: Slice[]; loading: boolean; total?: number }) {
  if (loading) return <div className={`skeleton ${styles.listSkeleton}`} />;
  if (!rows.length) return <p className="muted">No data yet.</p>;
  const max = total || Math.max(...rows.map((r) => r.count), 1);
  return (
    <ul className={styles.bars}>
      {rows.map((r) => (
        <li key={r.name}>
          <div className={styles.barLabel}>
            <span>{r.name}</span>
            <strong>{r.count}{total ? ` (${((r.count / max) * 100).toFixed(0)}%)` : ""}</strong>
          </div>
          <div className={styles.track}><div className={styles.bar} style={{ width: `${(r.count / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}
