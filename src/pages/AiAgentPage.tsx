import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  GitBranch,
  Info,
  LoaderCircle,
  LockKeyhole,
  MessageSquare,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { useMarg } from "../context/MargContext";
import { orchestrate } from "../services/ai/orchestrator";
import { pathways } from "../data/indianPathways";
import {
  AgentActionCard,
  Badge,
  PageHeader,
  Panel,
  SectionTitle,
} from "../components/ui";
import { ParentBriefModal } from "../components/ParentBriefModal";
import type { AIIntent } from "../types/ai";

const starters = [
  "I like both technology and design. Where do I start?",
  "Help me fit a practical project into my week.",
  "How is my readiness calculated?",
  "How can I discuss stream choices with my parents?",
];
export function AiAgentPage() {
  const { state, dispatch, readiness } = useMarg();
  const [input, setInput] = useState(""),
    [loading, setLoading] = useState(false),
    [basis, setBasis] = useState<string[]>([]),
    [showBasis, setShowBasis] = useState(true),
    [briefOpen, setBriefOpen] = useState(false),
    [fallback, setFallback] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const direction =
    pathways.find((pathway) => pathway.id === state.direction)?.name ||
    state.direction;
  useEffect(() => {
    if (state.messages.length > 1)
      endRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [state.messages.length]);
  async function send(value = input) {
    const message = value.trim();
    if (!message || loading) return;
    setInput("");
    setLoading(true);
    setFallback("");
    dispatch({ type: "ADD_MESSAGE", role: "user", content: message });
    const intent: AIIntent = /parent|mentor/i.test(message)
      ? "parent_brief"
      : /roadmap|project|plan|week/i.test(message)
        ? "roadmap"
        : "guidance";
    try {
      const response = await orchestrate({
        intent,
        message,
        context: {
          name: state.profile.name,
          grade: state.profile.grade,
          direction,
          readiness,
          skills: state.skills.map((skill) => ({
            name: skill.name,
            status: skill.status,
          })),
        },
      });
      dispatch({
        type: "ADD_MESSAGE",
        role: "assistant",
        content: response.message,
      });
      dispatch({ type: "SET_ENGINE", mode: response.mode });
      setBasis(response.reasoning);
      setFallback(response.fallbackReason || "");
    } catch {
      dispatch({
        type: "ADD_MESSAGE",
        role: "assistant",
        content:
          "Let’s keep the next step small: choose a problem, build one useful artifact, and write down what you learned. Your plan has not been changed.",
      });
      setFallback(
        "Using local practice guidance while the service is unavailable.",
      );
    } finally {
      setLoading(false);
    }
  }
  function draftAction() {
    dispatch({ type: "PROPOSE_ACTION" });
  }
  return (
    <>
      <PageHeader
        eyebrow="YOUR CO-PILOT / YOU’RE THE PILOT"
        title={<>Let’s think this through.</>}
        description="A little perspective when you need it. A useful next step when you’re ready."
        action={
          <Badge tone={state.engineMode === "demo" ? "violet" : "mint"}>
            <span className="live-dot" />
            {state.engineMode === "demo"
              ? "DETERMINISTIC DEMO"
              : "GEMINI CONFIGURED"}
          </Badge>
        }
      />
      <div className="agent-layout">
        <div className="agent-main">
          <Panel className="chat-panel">
            <div className="chat-header">
              <div className="agent-spark">
                <Sparkles size={17} />
              </div>
              <div>
                <strong>MARG career agent</strong>
                <span>
                  <span className="live-dot" />
                  Context-aware. Consent-led.
                </span>
              </div>
              <span className="chat-header-mode mono">
                {state.engineMode === "demo"
                  ? "LOCAL + DEMO LOGIC"
                  : "LIVE REQUESTS ENABLED"}
              </span>
            </div>
            <div className="chat-messages" aria-live="polite">
              <div className="chat-message assistant">
                <div className="message-avatar">
                  <Sparkles size={13} />
                </div>
                <div className="message-bubble">
                  <span className="message-name">MARG</span>
                  <p>
                    {state.profile.name || "Hey explorer"}, you don’t need a
                    perfect five-year plan. We can start with what’s on your
                    mind today.
                  </p>
                  <p>
                    {state.evidence.length
                      ? `You’ve already built ${state.evidence.length} piece${state.evidence.length === 1 ? "" : "s"} of evidence. Let’s use what you learned to choose a useful next move.`
                      : "Tell me what you’re curious about, what feels uncertain, or how much time you have. We’ll make the next move manageable."}
                  </p>
                </div>
              </div>
              {state.messages.map((message) => (
                <div
                  className={`chat-message ${message.role}`}
                  key={message.id}
                >
                  <div className="message-avatar">
                    {message.role === "user" ? (
                      state.profile.name.slice(0, 1) || "Y"
                    ) : (
                      <Sparkles size={13} />
                    )}
                  </div>
                  <div className="message-bubble">
                    <span className="message-name">
                      {message.role === "user" ? "YOU" : "MARG"}
                    </span>
                    <p>{message.content}</p>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="chat-thinking">
                  <LoaderCircle size={13} className="spin" />
                  <span>Considering your context…</span>
                </div>
              )}
              <div ref={endRef} />
            </div>
            {state.messages.length === 0 && (
              <div className="chat-starters">
                <span className="eyebrow">A FEW PLACES TO START</span>
                <div>
                  {starters.map((starter) => (
                    <button
                      key={starter}
                      onClick={() => send(starter)}
                      disabled={loading}
                    >
                      {starter}
                      <ArrowRight size={12} />
                    </button>
                  ))}
                </div>
              </div>
            )}
            {basis.length > 0 && (
              <div className="agent-reasoning">
                <button
                  onClick={() => setShowBasis(!showBasis)}
                  aria-expanded={showBasis}
                >
                  <Info size={12} />
                  Why this guidance?
                  <ChevronDown
                    size={12}
                    className={showBasis ? "rotate-180" : ""}
                  />
                </button>
                {showBasis && (
                  <div>
                    {basis.map((reason, i) => (
                      <p key={i}>
                        <span>{String(i + 1).padStart(2, "0")}</span>
                        {reason}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            )}
            {fallback && (
              <p className="agent-fallback">
                <Info size={11} />
                {fallback}
              </p>
            )}
            <form
              className="chat-composer"
              onSubmit={(event) => {
                event.preventDefault();
                send();
              }}
            >
              <textarea
                aria-label="Message your career agent"
                placeholder="What’s on your mind about your future?"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={6000}
                rows={2}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    send();
                  }
                }}
              />
              <button
                className="chat-send"
                type="submit"
                aria-label="Send message"
                disabled={!input.trim() || loading}
              >
                {loading ? (
                  <LoaderCircle className="spin" size={16} />
                ) : (
                  <ArrowRight size={18} />
                )}
              </button>
            </form>
            <div className="chat-footnote">
              <ShieldCheck size={10} />
              {state.engineMode === "live"
                ? "Sending uses your alias, stage, direction and skill summary with Gemini. No changes are automatic."
                : "Demo guidance is rule-based, not a live AI prediction. Your roadmap stays under your control."}
            </div>
          </Panel>
          <div className="agent-action-section">
            <div className="section-title">
              <h2>
                <GitBranch size={15} />
                Suggested roadmap adaptations
              </h2>
              <button
                className="text-link"
                onClick={draftAction}
                disabled={state.agentActions.some(
                  (action) => action.status === "pending",
                )}
              >
                <Plus size={12} />
                Draft a suggestion
              </button>
            </div>
            {state.agentActions.length ? (
              <div className="agent-actions-list">
                {[...state.agentActions].reverse().map((action) => (
                  <AgentActionCard key={action.id} action={action} />
                ))}
              </div>
            ) : (
              <div className="action-empty">
                <ShieldCheck size={20} />
                <div>
                  <h3>Your roadmap. Your approval.</h3>
                  <p>
                    Draft a context-aware suggestion to see its before-and-after
                    diff. It won’t apply until you say so.
                  </p>
                </div>
                <button className="btn btn-secondary" onClick={draftAction}>
                  Draft a suggestion
                  <ArrowRight size={13} />
                </button>
              </div>
            )}
          </div>
        </div>
        <aside className="agent-side">
          <Panel className="agent-context">
            <SectionTitle icon={<Compass />} title="The context I’m using" />
            <div className="agent-context-profile">
              <div className="avatar">
                {state.profile.name.slice(0, 1) || "Y"}
              </div>
              <div>
                <strong>{state.profile.name || "Explorer"}</strong>
                <span>
                  {state.profile.grade} · {state.profile.weeklyHours}h / week
                </span>
              </div>
            </div>
            <div className="context-field">
              <span className="eyebrow">TENTATIVE DIRECTION</span>
              <strong>
                {direction || "Exploring, without a fixed direction"}
              </strong>
            </div>
            <div className="context-field">
              <span className="eyebrow">CURIOSITY SIGNALS</span>
              <div className="context-tags">
                {state.profile.interests.length ? (
                  state.profile.interests.map((interest) => (
                    <span key={interest}>{interest}</span>
                  ))
                ) : (
                  <span>Open to discovery</span>
                )}
              </div>
            </div>
            <div className="context-readiness">
              <span>Evidence-based readiness</span>
              <strong>
                {readiness}
                <small>%</small>
              </strong>
            </div>
            <div className="context-readiness-track">
              <i style={{ width: `${readiness}%` }} />
            </div>
            <p className="context-note">
              This is a weighted portfolio-progress signal, not a suitability
              prediction.
            </p>
            <div className="context-field">
              <span className="eyebrow">BEHAVIORAL INDICATORS</span>
              <strong className="context-privacy">
                <ShieldCheck size={12} />
                {state.profile.behavioralOptIn
                  ? "Opted in · in-app progress only"
                  : "Off · your privacy, by default"}
              </strong>
            </div>
            <Link to="/onboarding" className="text-link">
              Review your profile
              <ChevronRight size={12} />
            </Link>
          </Panel>
          <Panel className="agent-parent">
            <Users size={23} />
            <h3>
              Make it a conversation,
              <br />
              not a confrontation.
            </h3>
            <p>
              Help a parent or mentor understand the direction you’re exploring,
              in your own time.
            </p>
            <button
              className="btn btn-secondary"
              onClick={() => setBriefOpen(true)}
            >
              Preview parent brief
              <ArrowRight size={12} />
            </button>
            <span>
              <LockKeyhole size={10} />
              You review. You consent. You share.
            </span>
          </Panel>
          <div className="agent-safety">
            <ShieldCheck size={17} />
            <div>
              <h4>Advice with boundaries.</h4>
              <p>
                No formal accreditation. No guaranteed admissions. No
                one-size-fits-all answer. Talk to a trusted counsellor for
                decisions that matter.
              </p>
            </div>
          </div>
        </aside>
      </div>
      {briefOpen && <ParentBriefModal onClose={() => setBriefOpen(false)} />}
    </>
  );
}
