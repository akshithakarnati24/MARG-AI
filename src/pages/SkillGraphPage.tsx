import {
  ArrowRight,
  Check,
  CircleDot,
  ExternalLink,
  Layers3,
  Route,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useMarg } from "../context/MargContext";
import { SkillEvidenceGraph } from "../components/graph/SkillEvidenceGraph";
import {
  ReadinessFormula,
  ReadinessRing,
  PageHeader,
  Panel,
  Badge,
} from "../components/ui";
import { missions } from "../data/missionsCatalog";
import type { SkillStatus } from "../types/marg";
import { calculateReadiness, MATURITY } from "../utils/readinessMath";
import "./mission.css";

const maturityLegend: { status: SkillStatus; label: string; tone: string }[] = [
  { status: "interested", label: "Interested", tone: "interested" },
  { status: "learning", label: "Learning", tone: "learning" },
  {
    status: "completed_learning",
    label: "Learning complete",
    tone: "completed",
  },
  {
    status: "verified_assignment",
    label: "Assignment evidence",
    tone: "assignment",
  },
  { status: "verified_project", label: "Project evidence", tone: "project" },
];

export function SkillGraphPage() {
  const { state, readiness } = useMarg();
  const totalSkills = state.skills.length;
  const withEvidence = state.skills.filter(
    (skill) =>
      skill.status === "verified_assignment" ||
      skill.status === "verified_project",
  ).length;
  const evidenceCount = state.evidence.filter(
    (evidence) => evidence.evaluation.passed,
  ).length;
  const projectCount = state.skills.filter(
    (skill) => skill.status === "verified_project",
  ).length;
  const activeCount = state.skills.filter(
    (skill) =>
      skill.status === "learning" || skill.status === "completed_learning",
  ).length;
  const nextSkill =
    state.skills.find(
      (skill) =>
        skill.status !== "verified_assignment" &&
        skill.status !== "verified_project",
    ) ?? state.skills[0];
  const nextMission = nextSkill
    ? missions.find((mission) => mission.skillId === nextSkill.id)
    : undefined;
  const readyMissionTo = nextMission
    ? `/missions?mission=${encodeURIComponent(nextMission.id)}`
    : "/missions";
  const readinessValue = calculateReadiness(state.skills);

  return (
    <div className="skills-page">
      <PageHeader
        eyebrow="YOUR SKILLS, IN CONTEXT"
        title={
          <>
            The evidence <span className="gradient-text">graph.</span>
          </>
        }
        description="See how capabilities connect, where evidence is accumulating, and which practical challenge could move you forward next."
        action={
          <div className="skills-header-signal">
            <ReadinessRing skills={state.skills} size={118} small />
            <div>
              <span className="eyebrow">LIVE READINESS</span>
              <strong>
                {readiness}
                <small>%</small>
              </strong>
              <span>derived from current skill maturity</span>
            </div>
          </div>
        }
      />

      <div className="skills-overview-grid">
        <Panel className="skills-overview-stat">
          <span className="skills-stat-icon">
            <Layers3 size={16} />
          </span>
          <span className="eyebrow">CONNECTED SKILLS</span>
          <strong>{totalSkills}</strong>
          <small>across your current roadmap</small>
        </Panel>
        <Panel className="skills-overview-stat">
          <span className="skills-stat-icon tone-mint">
            <Check size={16} />
          </span>
          <span className="eyebrow">VERIFIED EVIDENCE</span>
          <strong>{evidenceCount}</strong>
          <small>rubric-passed artifacts in this workspace</small>
        </Panel>
        <Panel className="skills-overview-stat">
          <span className="skills-stat-icon tone-violet">
            <Route size={16} />
          </span>
          <span className="eyebrow">SKILLS WITH EVIDENCE</span>
          <strong>
            {withEvidence}
            <small>/{totalSkills}</small>
          </strong>
          <small>
            {projectCount} at project maturity · {activeCount} actively
            developing
          </small>
        </Panel>
        <Panel className="skills-xp-card">
          <span className="eyebrow">YOUR MOMENTUM</span>
          <div>
            <span>
              <Zap size={16} />
              <strong>{state.xp}</strong>
              <small>XP</small>
            </span>
            <span>
              <span className="skills-streak-glyph">↗</span>
              <strong>{state.streak}</strong>
              <small>day streak</small>
            </span>
          </div>
          <Link to="/missions">
            Add a new signal
            <ArrowRight size={14} />
          </Link>
        </Panel>
      </div>

      <div className="skills-graph-layout">
        <Panel className="skills-graph-panel">
          <div className="skills-graph-heading">
            <div>
              <span className="eyebrow">CAPABILITY MAP</span>
              <h2>Explore your connected skills</h2>
              <p>
                Choose a node to inspect its links and recorded evidence. Drag
                to explore the map.
              </p>
            </div>
            <Badge tone="blue">LIVE STATE</Badge>
          </div>
          <div className="skills-graph-canvas">
            <SkillEvidenceGraph />
          </div>
          <div className="skills-graph-footer">
            <span>
              <CircleDot size={13} />
              Node status follows your current evidence state
            </span>
            <span>
              <ExternalLink size={13} />
              Select a skill to inspect
            </span>
          </div>
        </Panel>

        <aside className="skills-side-column">
          <Panel className="skills-legend-panel">
            <div className="skills-side-heading">
              <span className="eyebrow">MATURITY SCALE</span>
              <h3>Progress, not a label.</h3>
            </div>
            <p className="skills-legend-intro">
              Each skill contributes to readiness in proportion to its weight
              and evidence maturity.
            </p>
            <div className="skills-maturity-list">
              {maturityLegend.map((item) => (
                <div className="skills-maturity-item" key={item.status}>
                  <i className={`maturity-dot ${item.tone}`} />
                  <span>
                    <strong>{item.label}</strong>
                    <small>{item.status.replaceAll("_", " ")}</small>
                  </span>
                  <b>{Math.round(MATURITY[item.status] * 100)}%</b>
                </div>
              ))}
            </div>
            <ReadinessFormula skills={state.skills} />
            <div className="skills-live-formula">
              <span>LIVE WEIGHTED MATURITY</span>
              <strong>
                {readinessValue}
                <small>%</small>
              </strong>
            </div>
          </Panel>

          <Panel className="skills-next-panel">
            <div className="skills-next-icon">
              <Target size={17} />
            </div>
            <span className="eyebrow">SUGGESTED NEXT EVIDENCE</span>
            <h3>
              {nextMission?.title ??
                (nextSkill
                  ? `Build evidence for ${nextSkill.name}`
                  : "Explore another mission")}
            </h3>
            <p>
              {nextMission
                ? `A ${nextMission.duration.toLowerCase()} ${nextMission.difficulty.toLowerCase()} mission linked to ${nextSkill?.name ?? "your roadmap"}.`
                : "Choose a mission to create your next portfolio artifact."}
            </p>
            <Link to={readyMissionTo} className="btn btn-primary">
              Open mission
              <ArrowRight size={15} />
            </Link>
            <div className="skills-next-note">
              <Sparkles size={14} />
              <span>
                Passing a mission adds in-app rubric evidence and updates this
                graph. Revision feedback never raises skill maturity.
              </span>
            </div>
          </Panel>
        </aside>
      </div>

      <Panel className="skills-proof-note">
        <ShieldCheck size={18} />
        <div>
          <strong>Evidence means progress—not a credential.</strong>
          <p>
            “Verified” here means recorded by this workspace’s practice rubric.
            This prototype does not perform cryptographic, school, employer, or
            professional verification. Readiness is a navigation aid, not job
            eligibility or accreditation.
          </p>
        </div>
        <Link to="/missions">
          Build evidence
          <ArrowRight size={14} />
        </Link>
      </Panel>
    </div>
  );
}
