import { ArrowRight, CircleCheck, Clock3, Inbox } from "lucide-react";
import { Link } from "react-router";
import { RequestList } from "../components/request-list";
import { useWorkspace } from "../lib/store";
import {
  categories,
  daysSince,
  statuses,
  type AdminRequest,
  type RequestStatus,
} from "../lib/workspace-data";

const metricMeta: Record<RequestStatus, { label: string; icon: typeof Inbox }> =
  {
    New: { label: "New requests", icon: Inbox },
    "In progress": { label: "In progress", icon: Clock3 },
    Completed: { label: "Completed", icon: CircleCheck },
  };

function Sparkline({ jobs, id }: { jobs: AdminRequest[]; id: string }) {
  const counts = Array.from(
    { length: 7 },
    (_, day) =>
      jobs.filter((job) => daysSince(job.createdAt) === 6 - day).length,
  );
  const max = Math.max(1, ...counts);
  const points = counts.map((count) => 36 - (count / max) * 31);
  const path = points
    .slice(1)
    .reduce(
      (line, y, index) =>
        `${line} C${index * 20 + 9},${points[index]} ${index * 20 + 11},${y} ${index * 20 + 20},${y}`,
      `M0,${points[0]}`,
    );
  return (
    <svg
      className="spark"
      viewBox="0 0 120 46"
      role="img"
      aria-label={`Last seven days: ${counts.join(", ")}`}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity="0.22" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${path} V46 H0 Z`} fill={`url(#${id})`} />
      <path
        d={path}
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

function Breakdown({ requests }: { requests: AdminRequest[] }) {
  if (!requests.length) {
    return (
      <div className="empty">
        <Inbox aria-hidden="true" />
        <strong>No request data yet</strong>
        <p>Category totals will appear after your first request.</p>
      </div>
    );
  }

  const totals = categories.map(
    (category) =>
      requests.filter((request) => request.category === category).length,
  );
  return (
    <>
      <div className="donut" aria-hidden="true">
        <svg viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="43"
            fill="none"
            stroke="var(--surface-2)"
            strokeWidth="12"
          />
          {totals.map((total, index) => {
            if (!total) return null;
            const share = (100 * total) / requests.length;
            const offset =
              (totals.slice(0, index).reduce((sum, value) => sum + value, 0) *
                100) /
              requests.length;
            return (
              <circle
                key={index}
                cx="50"
                cy="50"
                r="43"
                pathLength="100"
                fill="none"
                strokeWidth="12"
                stroke={`var(--slice-${index})`}
                strokeDasharray={`${Math.max(share - 0.7, 0.5)} 100`}
                strokeDashoffset={-offset}
              />
            );
          })}
        </svg>
        <strong>{requests.length}</strong>
        <span>Requests</span>
      </div>
      <div className="legend">
        {categories.map((category, index) => (
          <Link
            key={category}
            to={`/requests?category=${encodeURIComponent(category)}`}
          >
            <span style={{ background: `var(--slice-${index})` }} />
            {category}
            <strong>{totals[index]}</strong>
          </Link>
        ))}
      </div>
    </>
  );
}

function HeroBoard() {
  const bars = [42, 68, 54, 82, 64, 94, 76];
  return (
    <div className="hero-board" aria-hidden="true">
      <div className="hero-board-top">
        <div>
          <small>Weekly pulse</small>
          <strong>Workspace activity</strong>
        </div>
        <span className="hero-live">7-day view</span>
      </div>
      <div className="hero-bars">
        {bars.map((height, index) => (
          <span
            key={index}
            className={index === 5 ? "peak" : ""}
            style={{ height: `${height}%` }}
          />
        ))}
      </div>
      <div className="hero-board-foot">
        <span>
          <i className="dot dot-accent" /> New requests
        </span>
        <span>
          <i className="dot dot-ink" /> Resolved
        </span>
        <strong>+24%</strong>
      </div>
    </div>
  );
}

export default function Home() {
  const { requests, state } = useWorkspace();
  const firstName = state.workspace.ownerName.trim().split(/\s+/)[0] || "there";

  return (
    <>
      <div className="hero">
        <div className="hero-copy">
          <h1>
            Workspace overview<span>.</span>
          </h1>
          <p>
            Welcome back, {firstName}. Here is what is happening across{" "}
            {state.workspace.name} today.
          </p>
        </div>
        <HeroBoard />
      </div>

      <section className="metrics" aria-label="Requests by status">
        {statuses.map((status, index) => {
          const jobs = requests.filter((request) => request.status === status);
          const { icon: Icon, label } = metricMeta[status];
          return (
            <Link
              key={status}
              className="metric panel"
              data-status={status}
              to={`/requests?status=${encodeURIComponent(status)}`}
            >
              <span className="metric-label">
                <span>
                  <Icon size={20} aria-hidden="true" />
                </span>
                {label}
              </span>
              <strong>{jobs.length}</strong>
              <Sparkline jobs={jobs} id={`spark-${index}`} />
            </Link>
          );
        })}
      </section>

      <div className="columns">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Recent requests</h2>
              <small>Latest activity from your customers and team.</small>
            </div>
            <Link className="text-link" to="/requests">
              View all <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <RequestList
            jobs={requests.slice(0, 5)}
            recent
            emptyTitle="No requests yet"
            emptyText="Create your first request to start tracking work."
            emptyAction={
              <Link className="text-link" to="/requests/new">
                Create your first request
              </Link>
            }
          />
        </section>
        <section className="panel breakdown">
          <div className="panel-head">
            <div>
              <h2>Request breakdown</h2>
              <small>Volume by category.</small>
            </div>
          </div>
          <Breakdown requests={requests} />
        </section>
      </div>
    </>
  );
}
