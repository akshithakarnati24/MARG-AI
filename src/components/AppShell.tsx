import { useEffect, useState } from "react";
import {
  NavLink,
  Outlet,
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Bell,
  Check,
  ChevronRight,
  Compass,
  Dna,
  Flame,
  GitBranch,
  LayoutDashboard,
  Menu,
  Orbit,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { useMarg } from "../context/MargContext";
import { Brand, ReadinessFormula } from "./ui";
import { demoSteps } from "../services/ai/demoSimulator";
import { getEngineMode } from "../services/ai/orchestrator";
import { getStorageRecoveryNotice } from "../services/storage/localStorageAdapter";

const navItems = [
  { to: "/dashboard", label: "Mission control", icon: LayoutDashboard },
  { to: "/dna", label: "Career DNA", icon: Dna },
  { to: "/explorer", label: "Career explorer", icon: Compass },
  { to: "/simulator", label: "Future simulator", icon: Orbit },
  { to: "/roadmap", label: "My roadmap", icon: GitBranch },
  { to: "/missions", label: "Mission mode", icon: Target },
  { to: "/skills", label: "Skill evidence graph", icon: Activity },
];
export function AppShell() {
  const { state, dispatch, readiness } = useMarg();
  const location = useLocation(),
    navigate = useNavigate();
  const [mobileNav, setMobileNav] = useState(false),
    [notifications, setNotifications] = useState(false),
    [search, setSearch] = useState("");
  const [recoveryNotice, setRecoveryNotice] = useState(
    getStorageRecoveryNotice,
  );
  useEffect(() => {
    setMobileNav(false);
    setNotifications(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname]);
  useEffect(() => {
    let mounted = true;
    getEngineMode().then((mode) => {
      if (mounted) dispatch({ type: "SET_ENGINE", mode });
    });
    return () => {
      mounted = false;
    };
  }, [dispatch]);
  const label =
    navItems.find((item) => item.to === location.pathname)?.label ||
    (location.pathname === "/agent" ? "AI career agent" : "Your journey");
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <Brand />
          <button
            className="icon-btn mobile-close"
            aria-label="Close navigation"
            onClick={() => setMobileNav(false)}
          >
            <X size={18} />
          </button>
        </div>
        <div className="workspace-label">
          YOUR WORKSPACE<span className="mono">01</span>
        </div>
        <nav aria-label="Main navigation">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `nav-item ${isActive ? "active" : ""}`
              }
            >
              <Icon size={18} strokeWidth={1.65} />
              <span>{label}</span>
              {to === "/missions" && (
                <span className="nav-count">
                  {
                    state.submissions.filter((s) => s.status === "passed")
                      .length
                  }
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-divider" />
        <div className="workspace-label">YOUR CO-PILOT</div>
        <NavLink
          to="/agent"
          className={({ isActive }) =>
            `nav-item agent-nav ${isActive ? "active" : ""}`
          }
        >
          <Sparkles size={18} />
          <span>AI career agent</span>
          <span className="live-dot" />
        </NavLink>
        <div className="sidebar-bottom">
          <div className="journey-note">
            <div className="journey-note-icon">
              <GitBranch size={17} />
            </div>
            <h4>
              Small steps.
              <br />
              Extraordinary futures.
            </h4>
            <p>
              Your direction can change.
              <br />
              Your progress stays with you.
            </p>
            <Link to="/roadmap">
              See your next move <ArrowRight size={13} />
            </Link>
          </div>
          <div className="privacy-note">
            <ShieldCheck size={14} />
            <span>Private by design. Yours to share.</span>
          </div>
          <Link
            to="/onboarding"
            className="profile-card"
            aria-label="Edit your student profile"
          >
            <div className="avatar">
              {state.profile.name.slice(0, 1) || "Y"}
            </div>
            <div>
              <strong>{state.profile.name || "Your workspace"}</strong>
              <span>
                {state.profile.grade} ·{" "}
                {state.demoActive ? "Demo explorer" : "Student explorer"}
              </span>
            </div>
            <ChevronRight size={15} />
          </Link>
        </div>
      </aside>
      {mobileNav && (
        <button
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileNav(false)}
        />
      )}
      <div className="main-column">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-btn menu-button"
              aria-label="Open navigation"
              onClick={() => setMobileNav(true)}
            >
              <Menu size={20} />
            </button>
            <span className="breadcrumb">
              Workspace <ChevronRight size={12} />
              <span>{label}</span>
            </span>
          </div>
          <div className="topbar-right">
            <div className="readiness-telemetry">
              <Activity size={12} />
              <span className="mono">
                {readiness}% <small>READY</small>
              </span>
              <ReadinessFormula skills={state.skills} />
            </div>
            <span className="engine-status">
              <i className="live-dot" />
              {state.engineMode === "demo" ? "Demo engine" : "Gemini enabled"}
              <span className="engine-status-detail">
                {state.engineMode === "demo"
                  ? "NO KEY NEEDED"
                  : "KEY CONFIGURED"}
              </span>
            </span>
            <div className="topbar-separator" />
            <form
              className="global-search"
              onSubmit={(event) => {
                event.preventDefault();
                navigate(
                  `/explorer${search ? `?q=${encodeURIComponent(search)}` : ""}`,
                );
              }}
            >
              <Search size={15} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Find your next move"
                aria-label="Search career pathways"
              />
              <kbd>↵</kbd>
            </form>
            <div className="notification-wrap">
              <button
                className={`icon-btn notification-button ${notifications ? "selected" : ""}`}
                aria-label="Show journey notifications"
                aria-expanded={notifications}
                onClick={() => setNotifications(!notifications)}
              >
                <Bell size={18} />
                {state.agentActions.some((a) => a.status === "pending") && (
                  <i />
                )}
              </button>
              {notifications && (
                <div className="notification-panel">
                  <h3>Your journey, at a glance</h3>
                  <p>
                    <Check size={14} />
                    Your progress is saved on this device.
                  </p>
                  <p>
                    <Target size={14} />
                    {state.evidence.length} portfolio evidence item
                    {state.evidence.length !== 1 ? "s" : ""} collected.
                  </p>
                  <Link to="/agent">
                    <Sparkles size={14} />
                    {
                      state.agentActions.filter((a) => a.status === "pending")
                        .length
                    }{" "}
                    actions awaiting your approval
                    <ChevronRight size={14} />
                  </Link>
                </div>
              )}
            </div>
            <div className="mini-avatar">
              {state.profile.name.slice(0, 1) || "Y"}
            </div>
          </div>
        </header>
        {recoveryNotice && (
          <div className="storage-recovery-notice" role="status">
            <ShieldCheck size={15} />
            <p>{recoveryNotice}</p>
            <button
              className="icon-btn"
              aria-label="Dismiss recovery notice"
              onClick={() => setRecoveryNotice(null)}
            >
              <X size={15} />
            </button>
          </div>
        )}
        {(state.demoActive || state.demoStep === 13) && <DemoJourneyBar />}
        <main className="workspace-main">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
        <footer className="workspace-footer">
          <span>
            <span className="live-dot" />
            YOUR FUTURE IS A WORK IN PROGRESS. SO ARE YOU.
          </span>
          <span>
            Guidance, not a guarantee.{" "}
            <Link to="/agent">
              You stay in control <ArrowRight size={11} />
            </Link>
          </span>
        </footer>
      </div>
    </div>
  );
}
export function DemoJourneyBar() {
  const { state, dispatch, resetDemo } = useMarg();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);
  const complete = state.demoStep >= 13;
  const index = Math.min(state.demoStep, 12);
  const current = demoSteps[index];
  const pendingApproval =
    state.demoStep === 9
      ? [...state.agentActions]
          .reverse()
          .find((action) => action.status === "pending")
      : undefined;
  function advance() {
    dispatch({ type: "DEMO_NEXT" });
    navigate(current?.path || "/dashboard");
  }
  return (
    <div className="demo-bar">
      <div className="demo-bar-main">
        <div className="demo-label">
          <span className="demo-play">
            <Play size={10} fill="currentColor" />
          </span>
          <strong>Ananya’s journey</strong>
          <span className="demo-divider" />
          <span className="demo-stage">
            {complete
              ? "Journey complete — keep exploring"
              : current?.title || "Explore your future"}
          </span>
        </div>
        <div className="demo-controls">
          <div
            className="demo-dots"
            aria-label={`${Math.min(state.demoStep, 13)} of 13 steps completed`}
          >
            {Array.from({ length: 13 }, (_, i) => (
              <span
                key={i}
                className={
                  i < state.demoStep
                    ? "done"
                    : i === state.demoStep
                      ? "current"
                      : ""
                }
              />
            ))}
          </div>
          <button
            className="demo-detail-btn"
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
          >
            {Math.min(state.demoStep, 13)} / 13
            <ChevronRight size={13} className={expanded ? "rotate-90" : ""} />
          </button>
          {complete ? (
            <button
              className="demo-next"
              onClick={() => {
                resetDemo();
                navigate("/dashboard");
              }}
            >
              <RotateCcw size={12} />
              Replay
            </button>
          ) : (
            <button className="demo-next" onClick={advance}>
              {pendingApproval ? "Approve & Apply" : "Next step"}
              <ArrowRight size={13} />
            </button>
          )}
        </div>
      </div>
      {pendingApproval && (
        <div
          className="demo-approval-preview"
          aria-label="Review the proposed demo roadmap change"
        >
          <div>
            <strong>BEFORE · YOUR CURRENT PLAN</strong>
            <p>{pendingApproval.before}</p>
          </div>
          <div>
            <strong>AFTER · ONLY IF YOU APPROVE</strong>
            <p>{pendingApproval.after}</p>
          </div>
        </div>
      )}
      {expanded && (
        <div className="demo-expanded">
          <p>
            Each step makes a real change to the demo workspace. You can also
            explore and complete activities manually. Approval and parent
            sharing remain your choice.
          </p>
          <ol>
            {demoSteps.map((step, i) => (
              <li
                key={i}
                className={
                  i < state.demoStep
                    ? "completed"
                    : i === state.demoStep
                      ? "current"
                      : ""
                }
              >
                <span>
                  {i < state.demoStep ? (
                    <Check size={10} />
                  ) : (
                    String(i + 1).padStart(2, "0")
                  )}
                </span>
                <button onClick={() => navigate(step.path)}>
                  {step.title}
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
export function TinyReadiness() {
  const { state, readiness } = useMarg();
  return (
    <div className="tiny-readiness">
      <span>{readiness}% ready</span>
      <ReadinessFormula skills={state.skills} />
    </div>
  );
}
