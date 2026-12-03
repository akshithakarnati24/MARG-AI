import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  Flag,
  GitBranch,
  History,
  LockKeyhole,
  Plus,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { useMarg } from "../context/MargContext";
import { pathways } from "../data/indianPathways";
import {
  AgentActionCard,
  Badge,
  EmptyState,
  PageHeader,
  Panel,
  SectionTitle,
} from "../components/ui";
import { ParentBriefModal } from "../components/ParentBriefModal";

export function RoadmapPage() {
  const { state, dispatch } = useMarg();
  const [briefOpen, setBriefOpen] = useState(false);
  const direction =
    pathways.find((pathway) => pathway.id === state.direction)?.name ||
    state.direction;
  const complete = state.plan.filter((day) => day.done).length;
  const totalMinutes = state.plan.reduce((sum, day) => sum + day.minutes, 0);
  return (
    <>
      <PageHeader
        eyebrow="SIGNAL 04 / TURN DIRECTION INTO ACTION"
        title={<>A direction. Not a deadline.</>}
        description="Your roadmap connects the bigger picture to the small things you can do this week."
        action={
          <button
            className="btn btn-secondary"
            onClick={() => setBriefOpen(true)}
          >
            <Users size={14} />
            Parent alignment brief
          </button>
        }
      />
      <div className="roadmap-direction-bar">
        <div className="roadmap-direction-icon">
          <GitBranch size={20} />
        </div>
        <div>
          <span className="eyebrow">YOUR TENTATIVE DIRECTION</span>
          <h2>{direction || "Still exploring — and that’s okay."}</h2>
        </div>
        <Badge tone="violet">ADAPTIVE ROADMAP</Badge>
        <Link to="/simulator" className="text-link">
          Revisit your direction
          <ArrowRight size={13} />
        </Link>
      </div>
      {state.agentActions.some((action) => action.status === "pending") && (
        <div className="roadmap-pending-actions">
          {state.agentActions
            .filter((action) => action.status === "pending")
            .map((action) => (
              <AgentActionCard key={action.id} action={action} />
            ))}
        </div>
      )}
      {!state.plan.length ? (
        <Panel>
          <EmptyState
            icon={<GitBranch />}
            title="Let’s give your curiosity a direction."
            action={
              state.direction ? (
                <button
                  className="btn btn-primary"
                  onClick={() => dispatch({ type: "GENERATE_ROADMAP" })}
                >
                  Build my roadmap
                  <ArrowRight size={14} />
                </button>
              ) : (
                <Link className="btn btn-primary" to="/simulator">
                  Explore your options
                  <ArrowRight size={14} />
                </Link>
              )
            }
          >
            A tentative stream choice helps us arrange practical milestones
            around your interests and available time. It’s always revisable.
          </EmptyState>
        </Panel>
      ) : (
        <div className="roadmap-layout">
          <div className="roadmap-main">
            <Panel className="roadmap-stages">
              <SectionTitle
                icon={<Flag />}
                title="The bigger picture"
                meta="BUILT TO EVOLVE"
              />
              <div className="milestone-list">
                {state.milestones.map((milestone, index) => (
                  <div
                    key={milestone.id}
                    className={`milestone milestone-${milestone.status}`}
                  >
                    <div className="milestone-track">
                      <div>
                        {milestone.status === "complete" ? (
                          <Check size={15} />
                        ) : milestone.status === "active" ? (
                          <Target size={16} />
                        ) : (
                          String(index + 1).padStart(2, "0")
                        )}
                      </div>
                      {index < state.milestones.length - 1 && <i />}
                    </div>
                    <div className="milestone-content">
                      <div className="flex-between">
                        <span className="milestone-period mono">
                          {milestone.period}
                        </span>
                        <Badge
                          tone={
                            milestone.status === "complete"
                              ? "mint"
                              : milestone.status === "active"
                                ? "blue"
                                : "neutral"
                          }
                        >
                          {milestone.status === "complete"
                            ? "COMPLETE"
                            : milestone.status === "active"
                              ? "IN MOTION"
                              : "UP NEXT"}
                        </Badge>
                      </div>
                      <h3>{milestone.title}</h3>
                      <p>{milestone.description}</p>
                      {milestone.status === "active" && (
                        <Link to="/missions">
                          Make your next proof
                          <ArrowRight size={12} />
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
            <Panel className="roadmap-week">
              <SectionTitle
                icon={<CheckCircle2 />}
                title="Your 7-day action plan"
                meta={`${complete}/${state.plan.length} COMPLETE`}
              />
              <div className="roadmap-week-progress">
                <span
                  style={{
                    width: `${state.plan.length ? (complete / state.plan.length) * 100 : 0}%`,
                  }}
                />
              </div>
              <div className="roadmap-days">
                {state.plan.map((day, index) => (
                  <div
                    className={`roadmap-day ${day.done ? "is-complete" : ""}`}
                    key={index}
                  >
                    <button
                      className="task-check"
                      aria-label={`${day.done ? "Unmark" : "Complete"} ${day.title}`}
                      aria-pressed={day.done}
                      onClick={() => dispatch({ type: "TOGGLE_DAY", index })}
                    >
                      {day.done && <Check size={12} />}
                    </button>
                    <span className="day-number mono">{day.day}</span>
                    <div>
                      <h4>{day.title}</h4>
                      <span>
                        {day.done
                          ? "A small step, made real."
                          : "One focused step forward."}
                      </span>
                    </div>
                    <span className="day-duration">
                      <Clock3 size={11} />
                      {day.minutes} min
                    </span>
                  </div>
                ))}
              </div>
              <div className="roadmap-week-foot">
                <Clock3 size={12} />
                {totalMinutes} minutes planned · Your weekly capacity:{" "}
                {state.profile.weeklyHours * 60} minutes
              </div>
            </Panel>
          </div>
          <aside className="roadmap-side">
            <Panel className="roadmap-adaptations">
              <SectionTitle
                icon={<History />}
                title="How your path is adapting"
              />
              {state.adaptations.length ? (
                <div className="adaptation-list">
                  {[...state.adaptations].reverse().map((adaptation) => (
                    <div key={adaptation.id} className="adaptation-record">
                      <div className="adaptation-date mono">
                        {new Date(adaptation.date).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        })}
                        <Badge tone="mint">YOU APPROVED</Badge>
                      </div>
                      <h3>{adaptation.title}</h3>
                      <div>
                        <span>Before</span>
                        <p>{adaptation.before}</p>
                      </div>
                      <ArrowDown size={12} />
                      <div>
                        <span>After</span>
                        <p>{adaptation.after}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="adaptation-empty">
                  <GitBranch size={23} />
                  <h3>Your path is taking shape.</h3>
                  <p>
                    When you approve an agent suggestion, the before-and-after
                    story lives here. Nothing changes in the background.
                  </p>
                  <Link to="/agent" className="text-link">
                    Talk to your co-pilot
                    <ArrowRight size={12} />
                  </Link>
                </div>
              )}
            </Panel>
            <Panel className="roadmap-parent">
              <div className="parent-mark">
                <Users size={22} />
              </div>
              <Badge tone="neutral">
                <LockKeyhole size={9} />
                CONSENT FIRST
              </Badge>
              <h3>
                Bring your people
                <br />
                into the picture.
              </h3>
              <p>
                A clear, calm brief helps your parent or mentor understand what
                you’re exploring and how they can help.
              </p>
              <button
                className="btn btn-secondary"
                onClick={() => setBriefOpen(true)}
              >
                Preview alignment brief
                <ArrowRight size={13} />
              </button>
              <span>
                <ShieldCheck size={11} />
                Nothing is sent automatically.
              </span>
            </Panel>
            <div className="roadmap-note">
              <Sparkles size={15} />
              <p>
                Changing your mind isn’t losing progress. Your evidence comes
                with you.
              </p>
            </div>
          </aside>
        </div>
      )}
      {briefOpen && <ParentBriefModal onClose={() => setBriefOpen(false)} />}
    </>
  );
}
