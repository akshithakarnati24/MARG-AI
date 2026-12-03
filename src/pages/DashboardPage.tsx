import { Link, useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Circle,
  Clock3,
  Compass,
  Flag,
  Flame,
  GitBranch,
  Layers3,
  MoreHorizontal,
  Orbit,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { useMarg } from "../context/MargContext";
import { missions } from "../data/missionsCatalog";
import { pathways } from "../data/indianPathways";
import {
  Badge,
  PageHeader,
  Panel,
  ReadinessFormula,
  ReadinessRing,
  SectionTitle,
} from "../components/ui";
import { SkillEvidenceGraph } from "../components/graph/SkillEvidenceGraph";

export function DashboardPage() {
  const { state, dispatch, readiness } = useMarg();
  const navigate = useNavigate();
  const verified = state.skills.filter(
    (skill) =>
      skill.status === "verified_assignment" ||
      skill.status === "verified_project",
  ).length;
  const completedMissions = new Set(
    state.submissions
      .filter((s) => s.status === "passed")
      .map((s) => s.missionId),
  );
  const activeMission =
    missions.find((mission) => !completedMissions.has(mission.id)) ||
    missions[0];
  const direction =
    pathways.find((pathway) => pathway.id === state.direction)?.name ||
    state.direction;
  const completedDays = state.plan.filter((day) => day.done).length;
  const date = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "short",
  }).format(new Date());
  function exploreInsight() {
    if (!state.agentActions.some((action) => action.status === "pending"))
      dispatch({ type: "PROPOSE_ACTION" });
    navigate("/agent");
  }
  return (
    <>
      <div className="dashboard-greeting">
        <div>
          <div className="eyebrow">
            <Sun size={12} />
            YOUR NEXT CHAPTER STARTS HERE
          </div>
          <h1>
            You’re finding your way,{" "}
            <span>{state.profile.name || "explorer"}.</span>
          </h1>
          <p>
            A little exploration. A little evidence. A future that feels more
            like you.
          </p>
        </div>
        <div className="dashboard-date">
          <span>{date}</span>
          <div>
            <span className="live-dot" />
            Your journey is live
          </div>
        </div>
      </div>
      <div className="dashboard-signal-row">
        <div>
          <span className="signal-icon">
            <Compass size={15} />
          </span>
          <span>
            <small>CURRENT CHAPTER</small>
            <strong>
              {state.profile.grade} <span>·</span> Exploring possibilities
            </strong>
          </span>
        </div>
        <div>
          <span className="signal-icon mint">
            <ShieldCheck size={15} />
          </span>
          <span>
            <small>PROOF, NOT JUST POTENTIAL</small>
            <strong>{verified} skills backed by evidence</strong>
          </span>
        </div>
        <div>
          <span className="signal-icon orange">
            <Flame size={15} />
          </span>
          <span>
            <small>MOMENTUM</small>
            <strong>
              {state.streak} day{state.streak !== 1 ? "s" : ""} active{" "}
              <span>·</span> {state.xp} XP earned
            </strong>
          </span>
        </div>
        <Link to="/dna" className="signal-dna">
          Refine your DNA
          <ArrowRight size={13} />
        </Link>
      </div>
      <div className="dashboard-hero-grid">
        <Panel className="readiness-panel">
          <SectionTitle
            icon={<Activity />}
            title="Your career readiness"
            meta="LIVE SIGNAL"
          />
          <div className="readiness-panel-body">
            <div className="readiness-dial">
              <ReadinessRing skills={state.skills} size={192} />
              <ReadinessFormula skills={state.skills} />
            </div>
            <div className="readiness-context">
              <Badge tone="mint">
                <span className="live-dot" />A WORK IN PROGRESS
              </Badge>
              <h2>
                Not a score to chase.
                <br />A foundation to build.
              </h2>
              <p>
                Your readiness grows when you turn learning into real,
                reviewable proof.
              </p>
              <div className="maturity-mini">
                <div>
                  <i className="maturity-blue" />
                  <span>Exploring & learning</span>
                  <strong>{state.skills.length - verified}</strong>
                </div>
                <div>
                  <i className="maturity-mint" />
                  <span>Evidence-backed skills</span>
                  <strong>{verified}</strong>
                </div>
              </div>
              <Link to="/skills" className="text-link">
                Explore your evidence
                <ArrowRight size={12} />
              </Link>
            </div>
          </div>
          <div className="readiness-bottom">
            <ShieldCheck size={12} />
            <span>
              Computed from your skills. No predictions. No hidden scores.
            </span>
            <InfoDot />
          </div>
        </Panel>
        <Panel className="active-mission-panel">
          <div className="mission-panel-heading">
            <span>
              <Target size={14} />
              YOUR NEXT BEST MOVE
            </span>
            <Badge tone="orange">ACTIVE MISSION</Badge>
          </div>
          <div className="mission-orbit-mark">
            <Target size={27} />
            <span />
            <i />
          </div>
          <h2>{activeMission.title}</h2>
          <p>{activeMission.description}</p>
          <div className="mission-mini-meta">
            <span>
              <Clock3 size={12} />
              {activeMission.duration}
            </span>
            <span>
              <Zap size={12} />
              {activeMission.xp} XP
            </span>
            <span>{activeMission.difficulty}</span>
          </div>
          <Link
            to={`/missions?mission=${activeMission.id}`}
            className="btn mission-start-btn"
          >
            {completedMissions.size === missions.length
              ? "Build another proof"
              : "Step into the mission"}
            <ArrowRight size={15} />
          </Link>
          <div className="mission-bottom-note">
            <span className="live-dot" />
            Real-world thinking. Real portfolio evidence.
          </div>
        </Panel>
      </div>
      <div className="dashboard-secondary-grid">
        <Panel className="weekly-plan-panel">
          <SectionTitle
            icon={<GitBranch />}
            title="Your next 7 days"
            to="/roadmap"
            link="Full roadmap"
          />
          <div className="plan-intro">
            <p>
              Big directions. <span>Small, doable steps.</span>
            </p>
            <span className="mono">
              {completedDays}/{state.plan.length || 7} COMPLETE
            </span>
          </div>
          {state.plan.length ? (
            <>
              <div className="week-track">
                {state.plan.map((day, index) => (
                  <button
                    key={index}
                    className={`week-day ${day.done ? "complete" : ""} ${!day.done && state.plan.findIndex((d) => !d.done) === index ? "today" : ""}`}
                    onClick={() => dispatch({ type: "TOGGLE_DAY", index })}
                    aria-label={`${day.day}: ${day.title}, ${day.done ? "completed" : "mark complete"}`}
                  >
                    <span>{`DAY ${String(index + 1).padStart(2, "0")}`}</span>
                    <div>
                      {day.done ? (
                        <Check size={14} />
                      ) : (
                        String(index + 1).padStart(2, "0")
                      )}
                    </div>
                    <i />
                  </button>
                ))}
              </div>
              <div className="next-plan-action">
                <span className="plan-next-icon">
                  <Flag size={15} />
                </span>
                <div>
                  <span className="eyebrow">UP NEXT</span>
                  <strong>
                    {state.plan.find((day) => !day.done)?.title ||
                      "A week of progress. What’s your next curiosity?"}
                  </strong>
                </div>
                <span className="next-plan-duration">
                  <Clock3 size={11} />
                  {state.plan.find((day) => !day.done)?.minutes || 15}m
                </span>
              </div>
            </>
          ) : (
            <div className="plan-start-empty">
              <GitBranch size={27} />
              <p>Choose a tentative direction to shape your week.</p>
              <Link className="btn btn-secondary btn-small" to="/simulator">
                Find your direction
                <ArrowRight size={12} />
              </Link>
            </div>
          )}
          <div className="plan-hours">
            <span>
              <Clock3 size={11} />
              Built around your {state.profile.weeklyHours} hours / week
            </span>
            <span>Room to change.</span>
          </div>
        </Panel>
        <Panel className="dashboard-evidence-panel">
          <SectionTitle
            icon={<Layers3 />}
            title="Your skills, connected"
            to="/skills"
            link="Open graph"
          />
          <div className="dashboard-graph">
            <SkillEvidenceGraph compact />
          </div>
          <div className="evidence-bottom">
            <span>
              <i className="legend-dot blue" />
              Learning
            </span>
            <span>
              <i className="legend-dot mint" />
              Evidence-backed
            </span>
            <span className="mono">
              {state.skills.length} NODES · {state.evidence.length} PROOFS
            </span>
          </div>
        </Panel>
      </div>
      <div className="dashboard-bottom-grid">
        <Panel className="agent-insight-panel">
          <div className="insight-heading">
            <span className="agent-spark">
              <Sparkles size={17} />
            </span>
            <div>
              <span className="eyebrow">A NOTE FROM YOUR CO-PILOT</span>
              <h3>Your path doesn’t have to be a straight line.</h3>
            </div>
            <Badge tone="violet">PROACTIVE INSIGHT</Badge>
          </div>
          <p>
            {state.evidence.length
              ? "Your practical evidence is growing. Let’s shift a little time from passive learning to a hands-on challenge, while keeping your options open."
              : "Try one small practical challenge before committing to a stream. How you approach a problem can teach you more than another career quiz."}
          </p>
          <div className="insight-bottom">
            <span>
              <ShieldCheck size={12} />
              Nothing changes without your approval.
            </span>
            <button className="insight-button" onClick={exploreInsight}>
              Explore this insight
              <ArrowRight size={13} />
            </button>
          </div>
        </Panel>
        <Panel className="direction-mini-panel">
          <div className="flex-between">
            <span className="eyebrow">YOUR EMERGING DIRECTION</span>
            <Orbit size={15} />
          </div>
          <h3>{direction || "Possibility, still open."}</h3>
          <p>
            {state.direction
              ? "A tentative direction, not a final decision."
              : "Your interests are signals. Let’s see where they lead."}
          </p>
          <Link to="/simulator">
            Try a future on
            <ArrowRight size={13} />
          </Link>
        </Panel>
      </div>
      <div className="dashboard-micro-disclosure">
        Readiness reflects weighted skill evidence, not academic marks,
        admissions odds, or career suitability. You’re always free to change
        direction.
      </div>
    </>
  );
}
function InfoDot() {
  return <span className="mono">TRANSPARENT BY DESIGN</span>;
}
