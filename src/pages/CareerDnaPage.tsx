import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Dna,
  Fingerprint,
  Info,
  Lightbulb,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { useMarg } from "../context/MargContext";
import { Badge, PageHeader, Panel, SectionTitle } from "../components/ui";
import type { Trait } from "../types/marg";

export function CareerDnaPage() {
  const { state, dispatch } = useMarg();
  const [traits, setTraits] = useState<Trait[]>(state.traits),
    [saved, setSaved] = useState(false),
    [answer, setAnswer] = useState<number | null>(null);
  const choices = [
    {
      label:
        "Map where the longest queues form, then test a second pickup point.",
      signal:
        "You’re starting with observation and a testable change. That’s a useful systems-thinking signal, not a fixed label.",
    },
    {
      label:
        "Talk to vendors and students to understand what makes the experience frustrating.",
      signal:
        "You’re starting with people and context. That’s a useful human-centred design signal, not a fixed label.",
    },
    {
      label:
        "Compare demand, pricing and preparation costs before changing the menu.",
      signal:
        "You’re starting with constraints and trade-offs. That’s a useful business-thinking signal, not a fixed label.",
    },
  ];
  function update(id: string, value: number) {
    setSaved(false);
    setTraits((previous) =>
      previous.map((trait) =>
        trait.id === id
          ? {
              ...trait,
              value,
              low: Math.max(0, value - 15),
              high: Math.min(100, value + 15),
            }
          : trait,
      ),
    );
  }
  function save() {
    dispatch({ type: "CALIBRATE", traits });
    setSaved(true);
  }
  const sorted = [...traits].sort((a, b) => b.value - a.value);
  const top = sorted[0];
  return (
    <>
      <PageHeader
        eyebrow="SIGNAL 01 / UNDERSTAND YOURSELF"
        title={
          <>
            Your interests are a signal.
            <br />
            <span className="gradient-text">Not a ceiling.</span>
          </>
        }
        description="Calibrate what feels like you. These self-reflection indicators will evolve as you try real things."
        action={
          <Badge tone="violet">
            <Dna size={12} />
            {state.dnaCalibrated ? "CALIBRATED" : "OPEN TO DISCOVERY"}
          </Badge>
        }
      />
      <div className="dna-layout">
        <Panel className="dna-calibration">
          <SectionTitle
            icon={<SlidersHorizontal />}
            title="Tune your starting signals"
            meta="SELF-REPORTED"
          />
          <p className="dna-intro">
            There’s no right profile. Move the sliders to match what energises
            you today.
          </p>
          <div className="trait-sliders">
            {traits.map((trait) => (
              <div className="trait-control" key={trait.id}>
                <div className="flex-between">
                  <label htmlFor={`trait-${trait.id}`}>{trait.name}</label>
                  <span className="mono">
                    {trait.value}
                    <small>/100</small>
                  </span>
                </div>
                <input
                  id={`trait-${trait.id}`}
                  type="range"
                  min={0}
                  max={100}
                  value={trait.value}
                  onChange={(e) => update(trait.id, Number(e.target.value))}
                  style={{ accentColor: trait.color }}
                  aria-valuetext={`${trait.value} out of 100, self-reported interest`}
                />
                <div className="trait-endpoints">
                  <span>Not my focus right now</span>
                  <span>Gives me energy</span>
                </div>
              </div>
            ))}
          </div>
          <div className="button-row">
            <button className="btn btn-primary" onClick={save}>
              {saved ? <Check size={14} /> : <Fingerprint size={14} />}{" "}
              {saved ? "Signals saved" : "Save my calibration"}
            </button>
            <button
              className="btn btn-ghost"
              onClick={() => {
                setTraits(state.traits);
                setSaved(false);
              }}
            >
              <RotateCcw size={13} />
              Reset changes
            </button>
          </div>
        </Panel>
        <Panel className="dna-signal-panel">
          <SectionTitle icon={<ActivityIcon />} title="Your signal landscape" />
          <DnaRadar traits={traits} />
          <div className="dna-leading-signal">
            <span className="eyebrow">YOUR STRONGEST CURRENT SIGNAL</span>
            <h3>{top?.name || "Curiosity"}</h3>
            <p>A good place to explore, not a rule about who you are.</p>
          </div>
          <div className="confidence-ranges">
            <div className="flex-between">
              <span>Exploratory range</span>
              <Info size={12} />
            </div>
            {traits.slice(0, 4).map((trait) => (
              <div className="confidence-row" key={trait.id}>
                <span>{trait.name}</span>
                <div className="confidence-track">
                  <i
                    style={{
                      left: `${trait.low}%`,
                      width: `${trait.high - trait.low}%`,
                      background: trait.color,
                    }}
                  />
                  <b style={{ left: `${trait.value}%` }} />
                </div>
                <code>
                  {trait.low}–{trait.high}
                </code>
              </div>
            ))}
            <p>
              Ranges are illustrative self-reflection uncertainty bands. They
              begin broad and narrow around your own slider inputs; they are not
              statistical confidence intervals or a validated personality test.
            </p>
          </div>
        </Panel>
      </div>
      <Panel className="dna-challenge">
        <div className="challenge-content">
          <Badge tone="orange">
            <Lightbulb size={11} />
            MICRO-CHALLENGE · 2 MIN
          </Badge>
          <h2>A school canteen. One lunch break. A very long queue.</h2>
          <p>
            Your school’s canteen has a 20-minute lunch break, unpredictable
            demand, and students missing meals. What would you try first?
          </p>
          <div className="challenge-choices">
            {choices.map((choice, i) => (
              <button
                key={choice.label}
                className={answer === i ? "selected" : ""}
                onClick={() => setAnswer(i)}
              >
                <span className="mono">{String.fromCharCode(65 + i)}</span>
                {choice.label}
                {answer === i && <Check size={14} />}
              </button>
            ))}
          </div>
          {answer !== null && (
            <div className="challenge-feedback">
              <Sparkles size={15} />
              <p>{choices[answer].signal}</p>
            </div>
          )}
        </div>
        <div className="challenge-aside">
          <span className="eyebrow">HOW YOU THINK MATTERS</span>
          <h3>
            One problem.
            <br />
            Many good instincts.
          </h3>
          <p>
            This exercise is for reflection. Explore the simulator for scored
            practice and saved evidence of your choices.
          </p>
          <Link className="text-link" to="/simulator">
            Try a day in the seat
            <ArrowRight size={13} />
          </Link>
        </div>
      </Panel>
      <div className="page-next-row">
        <p>
          <ShieldIcon />
          Your signals guide exploration. They never close a door.
        </p>
        <Link to="/explorer" className="btn btn-primary" onClick={save}>
          See where curiosity leads
          <ArrowRight size={15} />
        </Link>
      </div>
    </>
  );
}
function ActivityIcon() {
  return <Dna size={15} />;
}
function ShieldIcon() {
  return <Info size={13} />;
}
function DnaRadar({ traits }: { traits: Trait[] }) {
  const radius = 81,
    centre = 120,
    count = Math.max(traits.length, 1);
  function point(i: number, r: number) {
    const angle = (i * 2 * Math.PI) / count - Math.PI / 2;
    return `${centre + Math.cos(angle) * r},${centre + Math.sin(angle) * r}`;
  }
  return (
    <svg
      className="dna-radar"
      viewBox="0 0 240 240"
      role="img"
      aria-label="Self-reported career interest radar"
    >
      <defs>
        <linearGradient id="dnaFill">
          <stop stopColor="#8675ff" stopOpacity=".26" />
          <stop offset="1" stopColor="#4b99ff" stopOpacity=".1" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75, 1].map((scale) => (
        <polygon
          key={scale}
          points={traits.map((_, i) => point(i, radius * scale)).join(" ")}
          fill="none"
          stroke="#40537c"
          strokeOpacity=".35"
          strokeWidth=".6"
        />
      ))}
      {traits.map((_, i) => (
        <line
          key={i}
          x1={centre}
          y1={centre}
          x2={point(i, radius).split(",")[0]}
          y2={point(i, radius).split(",")[1]}
          stroke="#40537c"
          strokeOpacity=".35"
          strokeWidth=".6"
        />
      ))}
      <polygon
        points={traits
          .map((t, i) => point(i, (radius * t.value) / 100))
          .join(" ")}
        stroke="#9a9df1"
        strokeWidth="1.4"
        fill="url(#dnaFill)"
      />
      {traits.map((t, i) => {
        const [x, y] = point(i, (radius * t.value) / 100).split(",");
        const [tx, ty] = point(i, radius + 20).split(",");
        return (
          <g key={t.id}>
            <circle cx={x} cy={y} r="2.5" fill="#afb8ff" />
            <text
              x={tx}
              y={ty}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#7085ab"
              fontSize="6"
            >
              {t.name.split(" ")[0]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
