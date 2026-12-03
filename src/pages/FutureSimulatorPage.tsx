import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Clock3,
  Compass,
  FlaskConical,
  GitBranch,
  Info,
  Layers3,
  LockKeyhole,
  Orbit,
  Play,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { useMarg } from "../context/MargContext";
import { pathways, streams, pivotElasticity } from "../data/indianPathways";
import { microSimulations } from "../data/microSimulations";
import { Badge, PageHeader, Panel, SectionTitle } from "../components/ui";
import { MicroSimPlayer } from "../components/MicroSimPlayer";

export function FutureSimulatorPage() {
  const { state, dispatch } = useMarg();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const requestedPathway = pathways.find(
    (pathway) => pathway.id === params.get("pathway"),
  );
  const preferredStreams = streams.filter((stream) =>
    ["mpc", "mec", "humanities-design"].includes(stream.id),
  );
  const shownStreams =
    preferredStreams.length === 3 ? preferredStreams : streams.slice(0, 3);
  const [selectedStream, setSelectedStream] = useState(
      shownStreams[0]?.id || "",
    ),
    [activeScenario, setActiveScenario] = useState(
      microSimulations[0]?.id || "",
    ),
    [from, setFrom] = useState(pathways[0]?.id || ""),
    [to, setTo] = useState(pathways[1]?.id || "");
  const selected = streams.find((stream) => stream.id === selectedStream);
  const source = pathways.find((pathway) => pathway.id === from),
    destination = pathways.find((pathway) => pathway.id === to);
  const pivot = pivotElasticity.find(
    (item) => item.from === from && item.to === to,
  );
  const sharedSkills =
    source?.skills.filter((skill) => destination?.skills.includes(skill)) || [];
  const currentScenario = microSimulations.find(
    (scenario) => scenario.id === activeScenario,
  );
  function lock() {
    if (!selected) return;
    dispatch({
      type: "SET_DIRECTION",
      direction: requestedPathway
        ? `${selected.name} → ${requestedPathway.name}`
        : selected.name,
    });
    dispatch({ type: "GENERATE_ROADMAP" });
    navigate("/roadmap");
  }
  return (
    <>
      <PageHeader
        eyebrow="SIGNAL 03 / TRY A FUTURE ON"
        title={
          <>
            Before you choose a path,
            <br />
            <span className="gradient-text">step into it.</span>
          </>
        }
        description="See the trade-offs. Test your instincts. Keep your options open. A tentative choice is a starting point, not a lock."
        action={
          <Badge tone="violet">
            <Orbit size={12} />
            EXPERIMENT, DON’T PREDICT
          </Badge>
        }
      />
      {requestedPathway && (
        <div className="simulator-pathway-banner">
          <Compass size={16} />
          <span>
            Exploring the route to <strong>{requestedPathway.name}</strong>
          </span>
          <Link to="/explorer">
            Revisit pathways
            <ArrowRight size={12} />
          </Link>
        </div>
      )}
      <div className="simulator-section-header">
        <SectionTitle
          icon={<Layers3 />}
          title="One decision. Different possibilities."
        />
        <span className="mono">AFTER CLASS 10 · INDIAN STREAM CONTEXT</span>
      </div>
      <div className="stream-comparison">
        {shownStreams.map((stream, index) => (
          <Panel
            className={`stream-card ${selectedStream === stream.id ? "stream-selected" : ""}`}
            key={stream.id}
          >
            <div className="flex-between">
              <span className="stream-index mono">0{index + 1}</span>
              <button
                className="stream-select"
                onClick={() => setSelectedStream(stream.id)}
                aria-label={`Consider ${stream.name}`}
                aria-pressed={selectedStream === stream.id}
              >
                {selectedStream === stream.id ? <Check size={13} /> : <span />}
              </button>
            </div>
            <h2>{stream.name}</h2>
            <div className="stream-subjects">{stream.subjects.join(" · ")}</div>
            <div className="stream-details">
              <div>
                <span className="eyebrow">WHAT YOU’LL STRENGTHEN</span>
                {stream.strengths.map((strength) => (
                  <p key={strength}>
                    <Check size={10} />
                    {strength}
                  </p>
                ))}
              </div>
              <div>
                <span className="eyebrow">THE HONEST TRADE-OFF</span>
                <p className="stream-tradeoff">{stream.tradeoff}</p>
              </div>
              <div>
                <span className="eyebrow">ENTRANCE EXPLORATION</span>
                <p className="stream-tradeoff">{stream.entrance}</p>
              </div>
            </div>
            <button
              className={`btn ${selectedStream === stream.id ? "btn-primary" : "btn-secondary"}`}
              onClick={() => setSelectedStream(stream.id)}
            >
              {selectedStream === stream.id ? (
                <>
                  <Check size={13} />
                  Considering this path
                </>
              ) : (
                <>
                  Consider this path
                  <ArrowRight size={13} />
                </>
              )}
            </button>
          </Panel>
        ))}
      </div>
      <div className="stream-eligibility-note">
        <Info size={13} />
        <p>
          Subject combinations, stream names, course prerequisites, and entrance
          eligibility differ across boards and institutions. This is exploratory
          guidance, not an admissions recommendation.
        </p>
      </div>
      <Panel className="pivot-panel">
        <div className="pivot-heading">
          <div>
            <Badge tone="violet">
              <ArrowLeftRight size={11} />
              COUNTERFACTUAL PIVOT ELASTICITY
            </Badge>
            <h2>“What if I change my mind?”</h2>
            <p>
              Your evidence can travel with you. Formal subject prerequisites
              may not.
            </p>
          </div>
          <span className="pivot-heuristic-badge mono">
            QUALITATIVE HEURISTIC
            <br />
            NOT A PREDICTION
          </span>
        </div>
        <div className="pivot-selectors">
          <div>
            <label htmlFor="pivot-from" className="eyebrow">
              IF I START HERE
            </label>
            <select
              className="input"
              id="pivot-from"
              value={from}
              onChange={(event) => setFrom(event.target.value)}
            >
              {pathways.map((pathway) => (
                <option key={pathway.id} value={pathway.id}>
                  {pathway.name}
                </option>
              ))}
            </select>
          </div>
          <button
            className="pivot-swap icon-btn"
            onClick={() => {
              setFrom(to);
              setTo(from);
            }}
            aria-label="Swap pivot direction"
          >
            <ArrowLeftRight size={18} />
          </button>
          <div>
            <label htmlFor="pivot-to" className="eyebrow">
              AND LATER EXPLORE THIS
            </label>
            <select
              className="input"
              id="pivot-to"
              value={to}
              onChange={(event) => setTo(event.target.value)}
            >
              {pathways.map((pathway) => (
                <option key={pathway.id} value={pathway.id}>
                  {pathway.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="pivot-outcomes">
          <div>
            <span className="pivot-metric mint">
              <GitBranch size={18} />
            </span>
            <span className="eyebrow">WHAT COMES WITH YOU</span>
            <h3>
              {from === to
                ? "All current foundations"
                : `${sharedSkills.length} shared foundation${sharedSkills.length === 1 ? "" : "s"}`}
            </h3>
            <p>
              {(pivot?.sharedSkills || sharedSkills)
                .map((skill) => skill.replaceAll("-", " "))
                .join(" · ") ||
                "Your documented learning habits and reflection may help; direct subject overlap is limited."}
            </p>
          </div>
          <div>
            <span className="pivot-metric blue">
              <BookOpen size={18} />
            </span>
            <span className="eyebrow">WHAT YOU’LL NEED TO BRIDGE</span>
            <h3>
              {from === to
                ? "Deepen the same direction"
                : "A new layer of practice"}
            </h3>
            <p>
              {pivot?.bridge ||
                `Explore the foundations and portfolio expectations of ${destination?.name || "the new field"}. Add one small experiment before making a larger commitment.`}
            </p>
          </div>
          <div>
            <span className="pivot-metric orange">
              <ShieldCheck size={18} />
            </span>
            <span className="eyebrow">THE NON-NEGOTIABLE CHECK</span>
            <h3>Formal eligibility still matters</h3>
            <p>
              Shared skills are not equivalent to admission prerequisites.
              Verify subject requirements directly with each course and
              institution.
            </p>
          </div>
        </div>
        <div className="pivot-note">
          <Info size={12} />
          <p>
            {pivot?.heuristic ||
              "This comparison uses overlaps in the illustrative skill lists. It is not a measured transfer probability, a validated score, or a guarantee of an available course route."}
          </p>
        </div>
      </Panel>
      <div className="simulator-section-header simulation-heading">
        <SectionTitle icon={<Play />} title="A day in the seat" />
        <span className="mono">LESS IMAGINING. MORE TRYING.</span>
      </div>
      <div className="simulation-selector">
        {microSimulations.map((scenario) => (
          <button
            key={scenario.id}
            className={`simulation-option ${activeScenario === scenario.id ? "selected" : ""}`}
            onClick={() => setActiveScenario(scenario.id)}
          >
            <div className="simulation-option-icon">
              {scenario.id.includes("inventory") ? (
                <Layers3 size={21} />
              ) : (
                <Orbit size={21} />
              )}
            </div>
            <div>
              <span className="eyebrow">{scenario.role}</span>
              <h3>{scenario.title}</h3>
              <span className="simulation-duration">
                <Clock3 size={11} />
                {scenario.duration}
                <span>·</span>
                {scenario.steps.length} decisions
              </span>
            </div>
            <ChevronRight size={16} />
          </button>
        ))}
      </div>
      {currentScenario && (
        <MicroSimPlayer key={currentScenario.id} simulation={currentScenario} />
      )}
      <div className="lock-direction-panel">
        <div>
          <div className="eyebrow">
            <GitBranch size={12} />
            READY FOR A SMALL NEXT STEP?
          </div>
          <h2>A tentative direction. A real starting point.</h2>
          <p>
            {selected?.name || "Choose a stream above"}
            {requestedPathway ? ` · exploring ${requestedPathway.name}` : ""}.
            You can revisit this anytime.
          </p>
        </div>
        <button
          className="btn btn-primary btn-large"
          onClick={lock}
          disabled={!selected}
        >
          Lock tentative direction
          <ArrowRight size={16} />
        </button>
        <span>
          <ShieldCheck size={12} />
          Your initial roadmap will be drafted for your review. It needs your
          approval before applying.
        </span>
      </div>
    </>
  );
}
