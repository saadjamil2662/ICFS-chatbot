import { useState } from "react";
import { CheckCircle2, ClipboardList, Clock, LayoutDashboard, RefreshCw, Search, Star, Users } from "lucide-react";
import { useT } from "./i18n.jsx";

const DASHBOARD_STATS = [
  { label: "Total Complaints", value: "128", tone: "text-emerald-700", icon: ClipboardList, chip: "bg-emerald-50 text-emerald-700" },
  { label: "Pending", value: "34", tone: "text-amber-600", icon: Clock, chip: "bg-amber-50 text-amber-600" },
  { label: "In Progress", value: "19", tone: "text-blue-600", icon: RefreshCw, chip: "bg-blue-50 text-blue-600" },
  { label: "Resolved", value: "75", tone: "text-emerald-700", icon: CheckCircle2, chip: "bg-emerald-50 text-emerald-700" },
  { label: "Avg Rating", value: "4.2", tone: "text-emerald-700", star: true, icon: Star, chip: "bg-amber-50 text-amber-500" },
];

const COMPLAINTS_OVER_TIME = [
  { label: "Feb", value: 14 },
  { label: "Mar", value: 22 },
  { label: "Apr", value: 18 },
  { label: "May", value: 27 },
  { label: "Jun", value: 31 },
  { label: "Jul", value: 17 },
];

const RATING_DISTRIBUTION = [
  { label: "1 Star", value: 3 },
  { label: "2 Star", value: 5 },
  { label: "3 Star", value: 12 },
  { label: "4 Star", value: 28 },
  { label: "5 Star", value: 41 },
];

const SEED_COMPLAINTS = [
  { id: "CMP-1001", name: "Customer 01", email: "customer01@example.invalid", phone: "-", complaint: "Bond claim not processed after 3 weeks", status: "Pending", date: "Aug 01, 2026" },
  { id: "CMP-1002", name: "Customer 02", email: "customer02@example.invalid", phone: "-", complaint: "Transfer of ownership request stuck", status: "In Progress", date: "Jul 29, 2026" },
  { id: "CMP-1003", name: "Customer 03", email: "customer03@example.invalid", phone: "-", complaint: "Lost bond duplicate process unclear", status: "Resolved", date: "Jul 26, 2026" },
  { id: "CMP-1004", name: "Customer 04", email: "customer04@example.invalid", phone: "-", complaint: "Encashment amount incorrect", status: "Pending", date: "Jul 24, 2026" },
  { id: "CMP-1005", name: "Customer 05", email: "customer05@example.invalid", phone: "-", complaint: "Death case succession documents rejected", status: "Resolved", date: "Jul 20, 2026" },
];

const SEED_REVIEWS = [
  { id: "REV-2001", name: "Reviewer 01", email: "reviewer01@example.invalid", rating: 5, comment: "Very smooth process, staff was helpful.", date: "Aug 02, 2026" },
  { id: "REV-2002", name: "Reviewer 02", email: "reviewer02@example.invalid", rating: 3, comment: "Took longer than expected to get a response.", date: "Jul 30, 2026" },
  { id: "REV-2003", name: "Reviewer 03", email: "reviewer03@example.invalid", rating: 4, comment: "Good experience overall, portal could be faster.", date: "Jul 27, 2026" },
  { id: "REV-2004", name: "Reviewer 04", email: "reviewer04@example.invalid", rating: 5, comment: "No comment provided.", date: "Jul 25, 2026" },
];

// --- Expanded dashboard analytics (demo data) ---
const SECONDARY_STATS = [
  { label: "Avg Resolution Time", value: "4.6 days", sub: "↓ 0.8 days vs last month", subTone: "text-emerald-600" },
  { label: "Resolved Without Escalation", value: "82%", sub: "62 of 75 resolved cases", subTone: "text-slate-400" },
  { label: "New This Week", value: "9", sub: "Across all bond types", subTone: "text-slate-400" },
  { label: "Repeat Complainants", value: "6", sub: "Filed 2+ complaints, last 90 days", subTone: "text-slate-400" },
  { label: "Overdue (Past SLA)", value: "11", sub: "Pending beyond 7 working days", subTone: "text-slate-400", valueTone: "text-red-600" },
];

const COMPLAINTS_BY_CATEGORY = [
  { label: "Claim delays", value: 41, desc: "Claim processing delays" },
  { label: "Transfer", value: 27, desc: "Ownership transfer stuck" },
  { label: "Lost bond", value: 22, desc: "Lost or damaged bond" },
  { label: "Encashment", value: 19, desc: "Encashment amount errors" },
  { label: "Succession", value: 12, desc: "Succession case documents" },
];

const MANAGEMENT_INSIGHTS = [
  { tag: "High priority", tone: "red", title: "Claim processing is the top complaint driver", body: "41 of 128 complaints cite processing delays, and 11 cases are already past the 7 day SLA." },
  { tag: "Opportunity", tone: "blue", title: "Transfer requests need a status check-in step", body: "27 complaints mention stuck transfers, most from customers who had no update after submitting." },
  { tag: "Trending well", tone: "emerald", title: "Resolution rate without escalation improved", body: "82% of resolved cases closed without escalation this month, up from 74% last month." },
];

// What users actually did on the site (demo web analytics)
const TRAFFIC_STATS = [
  { label: "Today", value: "312", icon: Users },
  { label: "This Week", value: "1,847", icon: Users },
  { label: "This Month", value: "7,632", icon: Users },
  { label: "This Year", value: "84,915", icon: Users },
];

const SECTION_CLICKS = [
  { label: "Premium Prize Bonds", value: 4120 },
  { label: "Tax Calculator", value: 3580 },
  { label: "National Prize Bonds", value: 2960 },
  { label: "Chatbot", value: 2210 },
  { label: "Download Forms", value: 1740 },
  { label: "Office Guidance", value: 1180 },
];

const USER_PROBLEMS = [
  { label: "Encashment process", value: 38 },
  { label: "Prize money claim", value: 33 },
  { label: "Lost / damaged bond", value: 25 },
  { label: "Succession / death case", value: 19 },
  { label: "Ownership transfer", value: 14 },
];

const MISSING_DOCS = [
  { label: "Account Maintenance Certificate (AMC)", value: 52 },
  { label: "Original bond signed twice", value: 44 },
  { label: "Valid (unexpired) CNIC", value: 31 },
  { label: "FIR / police report (lost bond)", value: 18 },
  { label: "Indemnity bond on stamp paper", value: 12 },
];


function Stars({ value, size = "w-4 h-4" }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={size + " " + (i <= value ? "fill-amber-400 text-amber-400" : "text-slate-300")}
        />
      ))}
    </span>
  );
}

function LineChartMini({ data }) {
  const w = 560, h = 220, pad = 30;
  const max = Math.max(...data.map((d) => d.value)) * 1.15;
  const stepX = (w - pad * 2) / (data.length - 1);
  const points = data.map((d, i) => {
    const x = pad + i * stepX;
    const y = h - pad - (d.value / max) * (h - pad * 2);
    return { x, y, ...d };
  });
  const linePath = points.map((p, i) => (i === 0 ? "M" : "L") + p.x + " " + p.y).join(" ");
  const areaPath = linePath + ` L ${points[points.length - 1].x} ${h - pad} L ${points[0].x} ${h - pad} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto">
      {[0, 0.25, 0.5, 0.75, 1].map((f, i) => (
        <line key={i} x1={pad} x2={w - pad} y1={h - pad - f * (h - pad * 2)} y2={h - pad - f * (h - pad * 2)} stroke="#e2e8f0" strokeWidth="1" />
      ))}
      <path d={areaPath} fill="#0f8a52" opacity="0.1" />
      <path d={linePath} fill="none" stroke="#0f8a52" strokeWidth="2.5" />
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="4" fill="#0f8a52" stroke="white" strokeWidth="1.5" />
      ))}
      {points.map((p, i) => (
        <text key={i} x={p.x} y={h - 8} textAnchor="middle" fontSize="11" fill="#64748b">{p.label}</text>
      ))}
    </svg>
  );
}

function BarChartMini({ data }) {
  const w = 560, h = 220, pad = 30;
  const max = Math.max(...data.map((d) => d.value)) * 1.15;
  const bw = (w - pad * 2) / data.length;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto">
      {[0, 0.25, 0.5, 0.75, 1].map((f, i) => (
        <line key={i} x1={pad} x2={w - pad} y1={h - pad - f * (h - pad * 2)} y2={h - pad - f * (h - pad * 2)} stroke="#e2e8f0" strokeWidth="1" />
      ))}
      {data.map((d, i) => {
        const barH = (d.value / max) * (h - pad * 2);
        const x = pad + i * bw + bw * 0.2;
        const y = h - pad - barH;
        return (
          <g key={i}>
            <rect x={x} y={y} width={bw * 0.6} height={barH} fill="#0f8a52" rx="3" />
            <text x={x + bw * 0.3} y={h - 8} textAnchor="middle" fontSize="11" fill="#64748b">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  STAFF: LOGIN + DASHBOARD                                            */
/* ------------------------------------------------------------------ */

function DashboardStatCard({ s }) {
  const t = useT();
  const Icon = s.icon;
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs text-slate-500">{t(s.label)}</p>
        {Icon && (
          <span className={"w-7 h-7 rounded-lg flex items-center justify-center shrink-0 " + (s.chip || "bg-slate-100 text-slate-500")}>
            <Icon className="w-3.5 h-3.5" />
          </span>
        )}
      </div>
      <p className={"text-2xl font-bold flex items-center gap-1.5 " + s.tone}>
        {s.value}
        {s.star && <Star className="w-4 h-4 fill-amber-400 text-amber-400" />}
      </p>
    </div>
  );
}

// Horizontal ranked-bar list used across the analytics panels.
function RankedBars({ data, barClass = "bg-emerald-500", suffix = "" }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="space-y-3">
      {data.map((d, i) => (
        <div key={i}>
          <div className="flex justify-between text-sm mb-1 gap-3">
            <span className="text-slate-600 flex items-center gap-1.5">
              <span className="text-slate-400 font-mono text-xs">{i + 1}.</span> {d.label}
            </span>
            <span className="font-semibold text-[#0b3b26] whitespace-nowrap">{d.value.toLocaleString("en-US")}{suffix}</span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className={"h-full rounded-full " + barClass} style={{ width: (d.value / max) * 100 + "%" }} />
          </div>
        </div>
      ))}
    </div>
  );
}

const INSIGHT_TONES = {
  red: "border-red-400 bg-red-50 text-red-600 bg-red-100",
  blue: "border-blue-400 bg-blue-50 text-blue-600 bg-blue-100",
  emerald: "border-emerald-400 bg-emerald-50 text-emerald-600 bg-emerald-100",
};

const COMPLAINT_STATUSES = ["All", "Pending", "In Progress", "Resolved"];

export default function DashboardDemo({ breadcrumb }) {
  const t = useT();
  const [complaintSearch, setComplaintSearch] = useState("");
  const [reviewSearch, setReviewSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredComplaints = SEED_COMPLAINTS.filter((c) => {
    const matchesStatus = statusFilter === "All" || c.status === statusFilter;
    const matchesSearch = (c.id + c.name + c.email + c.phone + c.complaint)
      .toLowerCase()
      .includes(complaintSearch.toLowerCase());
    return matchesStatus && matchesSearch;
  });
  const filteredReviews = SEED_REVIEWS.filter((r) =>
    (r.id + r.name + r.email + r.comment).toLowerCase().includes(reviewSearch.toLowerCase())
  );

  const statusStyle = {
    Pending: "bg-amber-100 text-amber-700",
    "In Progress": "bg-blue-100 text-blue-700",
    Resolved: "bg-emerald-100 text-emerald-700",
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      {breadcrumb}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-lg bg-[#0b5d3b] text-white flex items-center justify-center">
            <LayoutDashboard className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-bold text-[#0b3b26]">{t("Dashboard Demo")}</h1>
        </div>

      </div>

      <p className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{t("This dashboard uses sample data for demonstration.")}</p>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-4">
        {DASHBOARD_STATS.map((s) => <DashboardStatCard key={s.label} s={s} />)}
      </div>

      {/* Secondary operational stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {SECONDARY_STATS.map((s) => (
          <div key={s.label} className="bg-white border border-emerald-200 rounded-xl p-5 shadow-sm">
            <p className="text-xs text-slate-500 mb-2">{t(s.label)}</p>
            <p className={"text-2xl font-bold " + (s.valueTone || "text-[#0b3b26]")}>{s.value}</p>
            {s.sub && <p className={"text-xs mt-1 " + (s.subTone || "text-slate-400")}>{s.sub}</p>}
          </div>
        ))}
      </div>

      {/* Website traffic */}
      <h2 className="font-semibold text-[#0b3b26] mb-3 flex items-center gap-2"><Users className="w-4.5 h-4.5 text-emerald-700" /> {t("Website Traffic")}</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {TRAFFIC_STATS.map((s) => (
          <div key={s.label} className="bg-[#0b5d3b] text-white rounded-xl p-5 shadow-sm">
            <p className="text-xs text-emerald-200 mb-2">{t(s.label)}</p>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-[11px] text-emerald-200/80 mt-1">{t("visitors")}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-[#0b3b26] mb-4">{t("Complaints Over Time")}</h2>
          <LineChartMini data={COMPLAINTS_OVER_TIME} />
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-[#0b3b26] mb-4">{t("Rating Distribution")}</h2>
          <BarChartMini data={RATING_DISTRIBUTION} />
        </div>
      </div>

      {/* Complaints by category + management insights */}
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-[#0b3b26] mb-4">{t("Complaints by Category")}</h2>
          <RankedBars data={COMPLAINTS_BY_CATEGORY} />
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-[#0b3b26] mb-4">{t("Management Insights")}</h2>
          <div className="space-y-3">
            {MANAGEMENT_INSIGHTS.map((ins, i) => {
              const [border, bg, chipText, chipBg] = INSIGHT_TONES[ins.tone].split(" ");
              return (
                <div key={i} className={"border-l-4 rounded-r-lg p-3.5 " + border + " " + bg}>
                  <span className={"inline-block text-[10px] font-semibold uppercase rounded-full px-2 py-0.5 mb-1.5 " + chipText + " " + chipBg}>{t(ins.tag)}</span>
                  <p className="text-sm font-semibold text-[#0b3b26] mb-1">{ins.title}</p>
                  <p className="text-xs text-slate-600">{ins.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Behaviour analytics: what users click, what they need help with, what docs they lack */}
      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-[#0b3b26] mb-1">{t("Most-clicked sections")}</h2>
          <p className="text-xs text-slate-500 mb-4">{t("Where users spend the most time")}</p>
          <RankedBars data={SECTION_CLICKS} barClass="bg-emerald-500" />
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-[#0b3b26] mb-1">{t("What users need help with")}</h2>
          <p className="text-xs text-slate-500 mb-4">{t("Problems users are trying to solve")}</p>
          <RankedBars data={USER_PROBLEMS} barClass="bg-blue-500" suffix="%" />
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-[#0b3b26] mb-1">{t("Most-missing documents")}</h2>
          <p className="text-xs text-slate-500 mb-4">{t("Flagged 'missing' in readiness checks")}</p>
          <RankedBars data={MISSING_DOCS} barClass="bg-amber-500" />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm mb-8 overflow-hidden">
        <div className="flex items-center justify-between gap-3 flex-wrap p-5 pb-0">
          <h2 className="font-semibold text-[#0b3b26]">
            {t("Recent Complaints")}{" "}
            <span className="text-xs font-normal text-slate-400">({filteredComplaints.length} {t("results")})</span>
          </h2>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={complaintSearch}
              onChange={(e) => setComplaintSearch(e.target.value)}
              placeholder={t("Search complaints...")}
              className="pl-8 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 w-48"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2 px-5 pt-3">
          {COMPLAINT_STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
                  aria-pressed={statusFilter === s}
              className={
                "text-xs font-medium px-3 py-1.5 rounded-full border transition-colors " +
                (statusFilter === s
                  ? "border-emerald-600 bg-emerald-600 text-white"
                  : "border-slate-200 text-slate-500 hover:border-emerald-300 hover:text-emerald-700")
              }
            >
              {t(s)}
            </button>
          ))}
        </div>
        <div className="overflow-x-auto p-5">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 border-b border-slate-100">
                <th className="pb-2 pr-4 font-medium">{t("ID")}</th>
                <th className="pb-2 pr-4 font-medium">{t("Name")}</th>
                <th className="pb-2 pr-4 font-medium">{t("Email")}</th>
                <th className="pb-2 pr-4 font-medium">{t("Phone")}</th>
                <th className="pb-2 pr-4 font-medium">{t("Complaint")}</th>
                <th className="pb-2 pr-4 font-medium">{t("Status")}</th>
                <th className="pb-2 font-medium">{t("Date")}</th>
              </tr>
            </thead>
            <tbody>
              {filteredComplaints.map((c) => (
                <tr key={c.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/70 transition-colors">
                  <td className="py-2.5 pr-4 font-mono text-xs text-emerald-700 whitespace-nowrap">{c.id}</td>
                  <td className="py-2.5 pr-4 font-medium text-[#0b3b26] whitespace-nowrap">{c.name}</td>
                  <td className="py-2.5 pr-4 text-slate-600 whitespace-nowrap">{c.email}</td>
                  <td className="py-2.5 pr-4 text-slate-600 whitespace-nowrap">{c.phone}</td>
                  <td className="py-2.5 pr-4 text-slate-600 min-w-[14rem]">{c.complaint}</td>
                  <td className="py-2.5 pr-4">
                    <span className={"text-xs font-medium px-2 py-1 rounded-full " + statusStyle[c.status]}>{t(c.status)}</span>
                  </td>
                  <td className="py-2.5 text-slate-500 whitespace-nowrap">{c.date}</td>
                </tr>
              ))}
              {filteredComplaints.length === 0 && (
                <tr><td colSpan={7} className="py-6 text-center text-slate-400">{t("No complaints match your search.")}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="flex items-center justify-between gap-3 flex-wrap p-5 pb-0">
          <h2 className="font-semibold text-[#0b3b26]">
            {t("Recent Reviews")}{" "}
            <span className="text-xs font-normal text-slate-400">({filteredReviews.length} {t("results")})</span>
          </h2>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={reviewSearch}
              onChange={(e) => setReviewSearch(e.target.value)}
              placeholder={t("Search reviews...")}
              className="pl-8 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 w-48"
            />
          </div>
        </div>
        <div className="overflow-x-auto p-5">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 border-b border-slate-100">
                <th className="pb-2 pr-4 font-medium">{t("ID")}</th>
                <th className="pb-2 pr-4 font-medium">{t("Name")}</th>
                <th className="pb-2 pr-4 font-medium">{t("Email")}</th>
                <th className="pb-2 pr-4 font-medium">{t("Rating")}</th>
                <th className="pb-2 pr-4 font-medium">{t("Comment")}</th>
                <th className="pb-2 font-medium">{t("Date")}</th>
              </tr>
            </thead>
            <tbody>
              {filteredReviews.map((r) => (
                <tr key={r.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/70 transition-colors">
                  <td className="py-2.5 pr-4 font-mono text-xs text-emerald-700 whitespace-nowrap">{r.id}</td>
                  <td className="py-2.5 pr-4 font-medium text-[#0b3b26] whitespace-nowrap">{r.name}</td>
                  <td className="py-2.5 pr-4 text-slate-600 whitespace-nowrap">{r.email}</td>
                  <td className="py-2.5 pr-4"><Stars value={r.rating} /></td>
                  <td className="py-2.5 pr-4 text-slate-600 min-w-[14rem]">{r.comment}</td>
                  <td className="py-2.5 text-slate-500 whitespace-nowrap">{r.date}</td>
                </tr>
              ))}
              {filteredReviews.length === 0 && (
                <tr><td colSpan={6} className="py-6 text-center text-slate-400">{t("No reviews match your search.")}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
