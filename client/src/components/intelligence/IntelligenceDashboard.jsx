import { useMemo } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/Card";
import { Button } from "../ui/Button";
import {
  Activity,
  Brain,
  Car,
  HeartPulse,
  ShieldAlert,
  Sparkles,
} from "lucide-react";

const INTERESTS = [
  { id: "outdoor", label: "Outdoor" },
  { id: "running", label: "Running" },
  { id: "travel", label: "Travel" },
  { id: "allergies", label: "Allergies" },
];

function InsightCard({ icon: Icon, title, risk, actions, detail, iconColor }) {
  const riskStyles = useMemo(() => {
    const level = risk?.toLowerCase() || "";
    if (level.includes("high") || level.includes("critical")) {
      return "bg-rose-500/10 text-rose-400 border-rose-500/20";
    }
    if (level.includes("medium") || level.includes("moderate")) {
      return "bg-amber-500/10 text-amber-400 border-amber-500/20";
    }
    return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
  }, [risk]);

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="glass p-4 rounded-xl border border-white/10 hover:bg-white/5 transition-all group"
    >
      <div className="flex items-center gap-2 mb-3">
        <Icon className={`w-5 h-5 ${iconColor}`} />
        <p className="text-sm font-semibold text-white">{title}</p>
      </div>
      <div className="flex items-baseline gap-2">
        <span
          className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border ${riskStyles}`}
        >
          {risk}
        </span>
      </div>
      {detail && (
        <p className="text-xs text-slate-400 mt-3 leading-relaxed line-clamp-2">
          {detail}
        </p>
      )}
      {Array.isArray(actions) && actions.length > 0 && (
        <ul className="mt-3 text-xs text-slate-400 space-y-2">
          {actions.map((a) => (
            <li
              key={a}
              className="flex items-start gap-2 group-hover:text-slate-300 transition-colors"
            >
              <span className="mt-1.5 w-1 h-1 rounded-full bg-slate-600 shrink-0" />
              {a}
            </li>
          ))}
        </ul>
      )}
    </motion.div>
  );
}

export function IntelligenceDashboard({
  decision,
  preferences,
  weatherProvenance,
  onToggleInterest,
  onSetAlertSensitivity,
  onSetAqiSensitivity,
}) {
  if (!decision?.normalized) {
    return (
      <div className="glass-card p-8 text-center border border-white/5">
        <Brain className="w-8 h-8 text-slate-700 mx-auto mb-3" />
        <p className="text-sm text-slate-500">
          No planning insights available for this location.
        </p>
      </div>
    );
  }

  const { impact, domainInsights, recommendations, summary, comfortNow } =
    decision;

  // Precompute for performance
  const commuteActions = useMemo(
    () => impact?.commute?.suggestedActions?.slice(0, 2) || [],
    [impact],
  );
  const healthActions = useMemo(
    () => impact?.health?.suggestedActions?.slice(0, 2) || [],
    [impact],
  );

  // Robust summary parsing
  const summaryPoints = useMemo(() => {
    if (!summary || typeof summary !== "string") return [];
    return summary
      .split(/[.?!]\s+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 3);
  }, [summary]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="space-y-6"
    >
      {/* Quick Decision UI / Badges */}
      <div className="flex flex-wrap gap-2">
        {impact?.commute?.risk && impact.commute.risk !== "Low" && (
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[10px] font-bold uppercase tracking-tight">
            <Car className="w-3 h-3" />
            Travel Risk: {impact.commute.risk}
          </span>
        )}
        {impact?.health?.risk && impact.health.risk !== "Low" && (
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-bold uppercase tracking-tight">
            <HeartPulse className="w-3 h-3" />
            {impact.health.risk} Comfort Impact
          </span>
        )}
        {typeof comfortNow === "number" && comfortNow > 80 && (
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold uppercase tracking-tight">
            <Sparkles className="w-3 h-3" />
            Ideal Conditions
          </span>
        )}
      </div>

      {weatherProvenance?.source === "cache" && (
        <div className="glass-card p-4 border border-amber-500/30 bg-amber-500/10 text-sm text-amber-100">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-300 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-200">
                Offline / degraded mode
              </p>
              <p className="text-amber-100/80 mt-1">
                Showing the last successful forecast snapshot
                {weatherProvenance.at
                  ? ` (saved ${new Date(weatherProvenance.at).toLocaleString()})`
                  : ""}
                . Reconnect to refresh live conditions.
              </p>
            </div>
          </div>
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Brain className="w-6 h-6 text-primary-300" />
            <CardTitle>Planning Insights</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="glass p-5 rounded-xl border border-white/10 bg-primary-500/5">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-yellow-300" />
              <p className="text-sm font-semibold text-white">Quick Brief</p>
            </div>

            <ul className="space-y-2">
              {summaryPoints.map((point, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-sm text-slate-200"
                >
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary-400 shrink-0" />
                  {point.endsWith(".") ? point : `${point}.`}
                </li>
              ))}
            </ul>

            <div className="mt-4 pt-4 border-t border-white/5 flex items-center gap-6">
              <div className="flex flex-col flex-1">
                <div className="flex justify-between items-end mb-1">
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                    Comfort Index
                  </span>
                  <span className="text-sm font-bold text-white">
                    {comfortNow ?? "--"}
                    <span className="text-slate-500 text-[10px] font-normal">
                      /100
                    </span>
                  </span>
                </div>
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${comfortNow ?? 0}%` }}
                    className={`h-full rounded-full ${
                      (comfortNow ?? 0) > 70
                        ? "bg-emerald-400"
                        : (comfortNow ?? 0) > 40
                          ? "bg-primary-400"
                          : "bg-rose-400"
                    }`}
                  />
                </div>
              </div>
            </div>
          </div>

          {impact && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <InsightCard
                icon={Car}
                iconColor="text-sky-300"
                title="Mobility"
                risk={`${impact.commute?.risk || "Unknown"} Risk`}
                actions={commuteActions}
              />
              <InsightCard
                icon={HeartPulse}
                iconColor="text-rose-300"
                title="Comfort"
                risk={`${impact.health?.risk || "Unknown"} Impact`}
                actions={healthActions}
              />
              <InsightCard
                icon={Activity}
                iconColor="text-emerald-300"
                title="Transitions"
                risk={impact.transition?.risk || "Stable"}
                detail={impact.transition?.detail}
              />
            </div>
          )}

          <div className="glass p-4 rounded-xl border border-white/10">
            <p className="text-sm font-semibold text-white mb-3">
              Domain Insights
            </p>
            <div className="flex flex-wrap gap-2">
              {!domainInsights?.length && (
                <p className="text-xs text-slate-500 italic">
                  No notable activity flags.
                </p>
              )}
              {Array.isArray(domainInsights) &&
                domainInsights.map((d) => (
                  <span
                    key={d.id}
                    className="text-[10px] uppercase tracking-wider px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300 flex items-center gap-2"
                  >
                    <span className="w-1 h-1 rounded-full bg-primary-400" />
                    <span className="font-bold">{d.domain}</span>
                    <span className="text-slate-500">|</span>
                    <span>{d.title}</span>
                  </span>
                ))}
            </div>
          </div>

          <div className="glass p-4 rounded-xl border border-white/10 space-y-3">
            <p className="text-sm font-semibold text-white">Personalization</p>
            <p className="text-xs text-slate-500">
              Stored locally for now; swap the storage adapter to sync with your
              backend when accounts are enabled.
            </p>

            <div>
              <p className="text-xs text-slate-400 mb-2">Interests</p>
              <div className="flex flex-wrap gap-2">
                {INTERESTS.map((i) => {
                  const active = preferences.interests?.includes(i.id);
                  return (
                    <Button
                      key={i.id}
                      type="button"
                      size="sm"
                      variant={active ? "primary" : "secondary"}
                      className="text-xs"
                      onClick={() => onToggleInterest(i.id)}
                    >
                      {i.label}
                    </Button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="text-xs text-slate-400 flex flex-col gap-1">
                Alert sensitivity
                <select
                  className="bg-slate-950/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-white"
                  value={preferences.alertSensitivity}
                  onChange={(e) => onSetAlertSensitivity(e.target.value)}
                >
                  <option value="balanced">Balanced</option>
                  <option value="calm">Calm (fewer nudges)</option>
                  <option value="critical">Critical only</option>
                </select>
              </label>
              <label className="text-xs text-slate-400 flex flex-col gap-1">
                Air quality sensitivity
                <select
                  className="bg-slate-950/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-white"
                  value={preferences.aqiSensitivity}
                  onChange={(e) => onSetAqiSensitivity(e.target.value)}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </label>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.section>
  );
}
