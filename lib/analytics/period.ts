/**
 * Formats an analytics drill-down range for a removable filter chip.
 *
 * The KPI tiles link into the leads/deals lists with the range's resolved
 * [from, to) bounds as ISO datetimes. The destination shows a chip so the user
 * knows why the list is filtered and can clear it — this renders its label.
 */
export function formatPeriodLabel(fromIso: string, toIso: string): string {
  const from = new Date(fromIso);
  const to = new Date(toIso);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
    return "selected period";
  }
  // The backend end bound is exclusive (start of the day after); show the last
  // included day so "Jul 1 – Jul 31" reads naturally rather than "– Aug 1".
  const lastDay = new Date(to.getTime() - 1);
  const fmt = (d: Date) =>
    d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  return `${fmt(from)} – ${fmt(lastDay)}`;
}
