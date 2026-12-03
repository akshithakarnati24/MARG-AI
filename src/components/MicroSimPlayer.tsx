import { useEffect, useRef, useState } from "react";
import { Check, ChevronRight, ClipboardList, RotateCcw } from "lucide-react";
import type { MicroChoice, MicroSimulation } from "../types/marg";
import { useMarg } from "../context/MargContext";
import "./interactive.css";

export function MicroSimPlayer({
  simulation,
}: {
  simulation: MicroSimulation;
}) {
  const { dispatch } = useMarg();
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [reflection, setReflection] = useState("");
  const [finished, setFinished] = useState(false);
  const resultSent = useRef(false);

  useEffect(() => {
    setStepIndex(0);
    setAnswers({});
    setReflection("");
    setFinished(false);
    resultSent.current = false;
  }, [simulation.id]);

  const steps = simulation.steps ?? [];
  const activeStep = steps[stepIndex];
  const selectedId = answers[stepIndex];
  const selectedChoice = activeStep?.choices.find(
    (choice) => choice.id === selectedId,
  );
  const activePrompt =
    activeStep?.promptByPreviousChoice?.[answers[stepIndex - 1]] ??
    activeStep?.prompt;
  const progress = steps.length
    ? Math.round(
        (Math.min(stepIndex + (finished ? 1 : 0), steps.length) /
          steps.length) *
          100,
      )
    : 0;

  const scoreAnswers = (selected: Record<number, string>): number => {
    const possible = steps.reduce(
      (sum, step) =>
        sum + Math.max(0, ...step.choices.map((choice) => choice.points)),
      0,
    );
    if (!possible) return 0;
    const earned = steps.reduce((sum, step, index) => {
      const choice = step.choices.find((item) => item.id === selected[index]);
      return sum + (choice?.points ?? 0);
    }, 0);
    return Math.max(0, Math.min(100, Math.round((earned / possible) * 100)));
  };

  const advance = () => {
    if (!selectedChoice || finished) return;
    if (stepIndex < steps.length - 1) {
      setStepIndex((current) => current + 1);
      return;
    }
    if (resultSent.current) return;
    resultSent.current = true;
    const resultId =
      typeof globalThis.crypto?.randomUUID === "function"
        ? `sim-${globalThis.crypto.randomUUID()}`
        : `sim-${simulation.id}-${Date.now()}`;
    const chosenLabels = steps.map(
      (step, index) =>
        step.choices.find((choice) => choice.id === answers[index])?.label ??
        "",
    );
    dispatch({
      type: "SIMULATION_RESULT",
      result: {
        id: resultId,
        scenarioId: simulation.id,
        score: scoreAnswers(answers),
        choices: chosenLabels,
        reflection: reflection.trim(),
      },
    });
    setFinished(true);
  };

  const reset = () => {
    resultSent.current = false;
    setStepIndex(0);
    setAnswers({});
    setReflection("");
    setFinished(false);
  };

  const choose = (choice: MicroChoice) => {
    if (finished) return;
    setAnswers((current) => ({ ...current, [stepIndex]: choice.id }));
  };

  if (!steps.length) {
    return (
      <section
        className="micro-player"
        aria-label={`${simulation.title} simulation`}
      >
        <div className="micro-empty">
          <ClipboardList size={20} aria-hidden="true" />
          <h3>Simulation steps are not available</h3>
          <p>This scenario does not contain playable steps yet.</p>
        </div>
      </section>
    );
  }

  return (
    <section
      className="micro-player"
      aria-label={`${simulation.title} simulation`}
    >
      <header className="micro-player-header">
        <div className="micro-title-wrap">
          <span className="eyebrow">Interactive micro-simulation</span>
          <h2>{simulation.title}</h2>
          <p>{simulation.description}</p>
        </div>
        <span className="micro-duration">{simulation.duration}</span>
      </header>

      <div className="micro-context-row">
        <span className="micro-role-label">Scenario</span>
        <span>{simulation.role}</span>
        <span className="micro-context-separator" aria-hidden="true">
          /
        </span>
        <span>
          Choose how you would respond; feedback appears after each choice.
        </span>
      </div>

      <div className="micro-progress" aria-label={`Progress: ${progress}%`}>
        <div className="micro-progress-meta">
          <span>
            {finished
              ? "Scenario complete"
              : `Decision ${stepIndex + 1} of ${steps.length}`}
          </span>
          <span>{progress}%</span>
        </div>
        <div
          className="micro-progress-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>

      {finished ? (
        <div className="micro-summary" role="status" aria-live="polite">
          <div className="micro-summary-icon">
            <Check size={19} aria-hidden="true" />
          </div>
          <div className="micro-summary-copy">
            <span className="eyebrow">
              Reflection saved to your learning record
            </span>
            <h3>Scenario complete</h3>
            <p>
              Your choices have been recorded with a score of{" "}
              <strong>{scoreAnswers(answers)}/100</strong>. This is a practice
              simulation, not a formal assessment.
            </p>
            <div className="micro-summary-detail">
              <span>
                {steps.length} decision{steps.length === 1 ? "" : "s"} completed
              </span>
              <span>
                {reflection.trim()
                  ? "Reflection included"
                  : "No reflection added"}
              </span>
            </div>
          </div>
          <button type="button" className="micro-reset-button" onClick={reset}>
            <RotateCcw size={15} aria-hidden="true" /> Play again
          </button>
        </div>
      ) : activeStep ? (
        <div className="micro-decision" key={`${simulation.id}-${stepIndex}`}>
          <div className="micro-step-heading">
            <span className="micro-step-number">
              {String(stepIndex + 1).padStart(2, "0")}
            </span>
            <h3>{activePrompt}</h3>
          </div>
          <div
            className="micro-choices"
            role="group"
            aria-label={`Answer choices for decision ${stepIndex + 1}`}
          >
            {activeStep.choices.map((choice, index) => {
              const selected = choice.id === selectedId;
              return (
                <button
                  className={`micro-choice ${selected ? "is-selected" : ""}`}
                  type="button"
                  key={choice.id}
                  aria-pressed={selected}
                  onClick={() => choose(choice)}
                >
                  <span className="micro-choice-key">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span className="micro-choice-label">{choice.label}</span>
                  {selected && (
                    <Check
                      size={16}
                      className="micro-choice-check"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
          {selectedChoice && (
            <div className="micro-feedback" role="status" aria-live="polite">
              <span className="micro-feedback-label">Decision feedback</span>
              <p>{selectedChoice.feedback}</p>
            </div>
          )}
          {stepIndex === steps.length - 1 && selectedChoice && (
            <label className="micro-reflection-field">
              <span>
                What would you take forward from this scenario?{" "}
                <small>Optional</small>
              </span>
              <textarea
                value={reflection}
                onChange={(event) => setReflection(event.target.value)}
                rows={3}
                maxLength={600}
                placeholder="Capture one thought in your own words…"
              />
            </label>
          )}
          <div className="micro-decision-footer">
            <span>
              {selectedChoice
                ? "Your selection is saved for this session."
                : "Select one response to continue."}
            </span>
            <button
              className="micro-next-button"
              type="button"
              onClick={advance}
              disabled={!selectedChoice}
            >
              {stepIndex === steps.length - 1
                ? "Finish scenario"
                : "Next decision"}
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
