import { Component, useState, type ReactNode, type ErrorInfo } from "react";
import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronRight,
  Info,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useMarg } from "../context/MargContext";
import type { AgentAction, SkillNode } from "../types/marg";
import { calculateReadiness, MATURITY } from "../utils/readinessMath";

export function Brand({ small = false }: { small?: boolean }) {
  return (
    <Link
      to="/"
      className={`brand ${small ? "brand-small" : ""}`}
      aria-label="MARG AI home"
    >
      <span className="brand-mark">
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path d="M7 29V12l13 13 13-13v17" />
          <circle cx="33" cy="6" r="3" />
        </svg>
      </span>
      <span>
        MARG<span className="brand-ai">AI</span>
      </span>
    </Link>
  );
}
export function Panel({
  children,
  className = "",
  ...props
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section className={`panel ${className}`} {...props}>
      {children}
    </section>
  );
}
export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: ReactNode;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-header">
      <div>
        <div className="eyebrow">
          <span className="tiny-line" />
          {eyebrow}
        </div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action && <div className="page-header-action">{action}</div>}
    </div>
  );
}
export function SectionTitle({
  icon,
  title,
  meta,
  link,
  to,
}: {
  icon?: ReactNode;
  title: string;
  meta?: string;
  link?: string;
  to?: string;
}) {
  return (
    <div className="section-title">
      <h2>
        {icon}
        {title}
        {meta && <span className="section-meta">{meta}</span>}
      </h2>
      {to && (
        <Link className="text-link" to={to}>
          {link || "Explore"}
          <ChevronRight size={14} />
        </Link>
      )}
    </div>
  );
}
export function Badge({
  children,
  tone = "blue",
}: {
  children: ReactNode;
  tone?: string;
}) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}
export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon?: ReactNode;
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon || <Sparkles />}</div>
      <h3>{title}</h3>
      <p>{children}</p>
      {action}
    </div>
  );
}
export function ReadinessRing({
  skills,
  size = 188,
  small = false,
}: {
  skills: SkillNode[];
  size?: number;
  small?: boolean;
}) {
  const readiness = calculateReadiness(skills);
  const radius = 76,
    circumference = 2 * Math.PI * radius;
  return (
    <div
      className={`readiness-ring ${small ? "ring-small" : ""}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 200 200"
        aria-label={`Career readiness ${readiness} percent`}
        role="img"
      >
        <defs>
          <linearGradient
            id={`ringGradient${size}`}
            x1="0"
            y1="1"
            x2="1"
            y2="0"
          >
            <stop stopColor="#7D5CFF" />
            <stop offset="1" stopColor="#48AEFF" />
          </linearGradient>
        </defs>
        <circle className="ring-outer" cx="100" cy="100" r="96" />
        <circle className="ring-track" cx="100" cy="100" r={radius} />
        <circle
          className="ring-progress"
          cx="100"
          cy="100"
          r={radius}
          stroke={`url(#ringGradient${size})`}
          strokeDasharray={`${(circumference * readiness) / 100} ${circumference}`}
          transform="rotate(-90 100 100)"
        />
        <circle className="ring-inner" cx="100" cy="100" r="61" />
      </svg>
      <div className="ring-content">
        <span className="ring-value">
          {readiness}
          <small>%</small>
        </span>
        <span className="ring-label">CAREER READINESS</span>
        {!small && <span className="ring-caption">Built on evidence</span>}
      </div>
    </div>
  );
}
export function ReadinessFormula({ skills }: { skills: SkillNode[] }) {
  const [open, setOpen] = useState(false);
  const totalWeight = skills.reduce((sum, skill) => sum + skill.weight, 0);
  const weighted = skills.reduce(
    (sum, skill) => sum + skill.weight * MATURITY[skill.status],
    0,
  );
  return (
    <div className="formula-wrapper">
      <button
        className="formula-toggle"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <Info size={13} />
        How is this calculated?
      </button>
      {open && (
        <div className="formula-popover">
          <div className="flex-between">
            <h3>Evidence, not guesswork.</h3>
            <button
              className="icon-btn"
              aria-label="Close readiness calculation"
              onClick={() => setOpen(false)}
            >
              <X size={14} />
            </button>
          </div>
          <p>Readiness = round(Σ skill weight × maturity ÷ Σ weights × 100).</p>
          <div className="formula-summary">
            round({weighted.toFixed(2)} ÷ {totalWeight} × 100) ={" "}
            <strong>{calculateReadiness(skills)}%</strong>
          </div>
          {skills.map((skill) => (
            <div className="formula-row" key={skill.id}>
              <span>
                {skill.name}
                <small>{skill.status.replaceAll("_", " ")}</small>
              </span>
              <code>
                {skill.weight} × {MATURITY[skill.status].toFixed(2)}
              </code>
            </div>
          ))}
          <p className="micro-copy">
            Weights 1–5. Maturity: interested 0 · learning .15 · completed
            learning .35 · assignment .75 · project 1. This measures portfolio
            progress, not job eligibility.
          </p>
        </div>
      )}
    </div>
  );
}
export function AgentActionCard({ action }: { action: AgentAction }) {
  const { dispatch } = useMarg();
  return (
    <div className={`agent-action action-${action.status}`}>
      <div className="flex-between">
        <Badge tone="violet">
          <Sparkles size={12} />
          PROPOSED ADAPTATION
        </Badge>
        <span className="mono micro-copy">{action.status.toUpperCase()}</span>
      </div>
      <h3>{action.title}</h3>
      <p>{action.rationale}</p>
      <div className="action-diff">
        <div>
          <span className="diff-label">BEFORE · FIRST ACTION</span>
          <p>{action.before}</p>
        </div>
        <ArrowDown size={16} />
        <div>
          <span className="diff-label after">AFTER · FIRST ACTION</span>
          <p>{action.after}</p>
        </div>
      </div>
      <details className="action-plan-preview">
        <summary>
          Review all {action.proposedPlan.length} proposed actions
        </summary>
        <ol aria-label="Full roadmap proposal">
          {action.proposedPlan.map((day, index) => (
            <li key={`${day.day}-${index}`}>
              <span className="mono">{day.day}</span>
              <p>{day.title}</p>
              <code>{day.minutes} min</code>
            </li>
          ))}
        </ol>
      </details>
      {action.status === "pending" ? (
        <>
          <div className="consent-hint">
            <ShieldCheck size={14} />
            Your roadmap stays unchanged until you approve.
          </div>
          <div className="button-row">
            <button
              className="btn btn-primary"
              onClick={() =>
                dispatch({ type: "APPROVE_ACTION", id: action.id })
              }
            >
              <Check size={15} />
              Approve & Apply
            </button>
            <button
              className="btn btn-ghost"
              onClick={() =>
                dispatch({ type: "DISMISS_ACTION", id: action.id })
              }
            >
              Dismiss
            </button>
          </div>
        </>
      ) : (
        <div className="consent-hint">
          <Check size={14} />
          {action.status === "approved"
            ? "Applied to your roadmap. View the adaptation history."
            : "Dismissed. Your roadmap was not changed."}
        </div>
      )}
    </div>
  );
}
export function ArrowLink({
  to,
  children,
}: {
  to: string;
  children: ReactNode;
}) {
  return (
    <Link className="btn btn-secondary" to={to}>
      {children}
      <ArrowRight size={15} />
    </Link>
  );
}
export class ErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("MARG interface error", error.message, info.componentStack);
  }
  render() {
    if (this.state.failed)
      return (
        <main className="fatal-state">
          <Brand />
          <h1>Let’s get your journey back on track.</h1>
          <p>
            Your browser-saved work is still here. Reload to recover the
            workspace.
          </p>
          <button
            className="btn btn-primary"
            onClick={() => window.location.reload()}
          >
            Reload workspace
          </button>
        </main>
      );
    return this.props.children;
  }
}
