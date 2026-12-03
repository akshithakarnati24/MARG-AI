import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowDownRight,
  ArrowRight,
  Check,
  Clock3,
  Download,
  ExternalLink,
  FileText,
  LockKeyhole,
  RotateCcw,
  Send,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { useMarg } from "../context/MargContext";
import { missions, passingSampleArtifact } from "../data/missionsCatalog";
import type { Evaluation, Mission, Submission } from "../types/marg";
import { PASS_THRESHOLD } from "../utils/rubricEvaluator";
import { Badge, PageHeader, Panel } from "../components/ui";
import "./mission.css";

const FORMATIVE_DISCLOSURE =
  "AI rubric evaluation provides formative practice feedback and self-directed portfolio evidence—not formal academic or professional accreditation.";

function latestSubmission(
  submissions: Submission[],
  missionId: string,
): Submission | undefined {
  for (let index = submissions.length - 1; index >= 0; index -= 1) {
    if (submissions[index].missionId === missionId) return submissions[index];
  }
  return undefined;
}

function dimensionFor(evaluation: Evaluation, rubricId: string) {
  return (
    evaluation.dimensions.find((dimension) => dimension.id === rubricId) ??
    evaluation.dimensions.find(
      (dimension) => dimension.name.toLowerCase() === rubricId.toLowerCase(),
    )
  );
}

function weightedPoints(score: number, max: number, weight: number) {
  if (max <= 0) return 0;
  return (score / max) * weight;
}

export function MissionModePage() {
  const { state, dispatch } = useMarg();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryMission = searchParams.get("mission");
  const initialMissionId = missions.some(
    (mission) => mission.id === queryMission,
  )
    ? queryMission!
    : (missions[0]?.id ?? "");
  const [selectedMissionId, setSelectedMissionId] = useState(initialMissionId);
  const selectedMission =
    missions.find((mission) => mission.id === selectedMissionId) ?? missions[0];
  const currentSubmission = selectedMission
    ? latestSubmission(state.submissions, selectedMission.id)
    : undefined;
  const [artifact, setArtifact] = useState(currentSubmission?.artifact ?? "");

  useEffect(() => {
    if (
      queryMission &&
      missions.some((mission) => mission.id === queryMission) &&
      queryMission !== selectedMissionId
    ) {
      setSelectedMissionId(queryMission);
    }
  }, [queryMission, selectedMissionId]);

  useEffect(() => {
    if (selectedMission)
      setArtifact(
        latestSubmission(state.submissions, selectedMission.id)?.artifact ?? "",
      );
  }, [selectedMissionId]);

  const categories = useMemo(
    () => [...new Set(missions.map((mission) => mission.category))],
    [],
  );
  const completedCount = state.submissions.length;

  function selectMission(mission: Mission) {
    setSelectedMissionId(mission.id);
    setSearchParams({ mission: mission.id }, { replace: true });
    setArtifact(
      latestSubmission(state.submissions, mission.id)?.artifact ?? "",
    );
  }

  function submitArtifact() {
    if (!selectedMission || !artifact.trim()) return;
    dispatch({
      type: "SUBMIT_MISSION",
      missionId: selectedMission.id,
      artifact,
    });
  }

  function downloadArtifact() {
    if (!currentSubmission) return;
    const blob = new Blob([currentSubmission.artifact], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${selectedMission?.id ?? "mission"}-evidence.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  const linkedSkill = selectedMission
    ? state.skills.find((skill) => skill.id === selectedMission.skillId)
    : undefined;
  const evaluation = currentSubmission?.evaluation;
  const passed = currentSubmission?.status === "passed";

  return (
    <div className="mission-page">
      <PageHeader
        eyebrow="BUILD PROOF, NOT JUST A PLAN"
        title={
          <>
            Mission <span className="gradient-text">Mode.</span>
          </>
        }
        description="Choose a practical challenge, make something you can explain, and use the rubric to decide what to strengthen next."
        action={
          <div className="mission-live-stats">
            <span>
              <Zap size={15} />
              <strong>{state.xp}</strong>
              <small>XP earned</small>
            </span>
            <span>
              <span className="mission-streak-mark">↗</span>
              <strong>{state.streak}</strong>
              <small>day streak</small>
            </span>
          </div>
        }
      />

      <div className="mission-workspace">
        <aside className="mission-catalog panel" aria-label="Mission catalog">
          <div className="mission-catalog-head">
            <div>
              <span className="eyebrow">FIELD ASSIGNMENTS</span>
              <h2>Pick a mission</h2>
            </div>
            <span className="mission-catalog-count mono">
              {String(missions.length).padStart(2, "0")}
            </span>
          </div>
          <div className="mission-category-list">
            {categories.map((category) => (
              <span key={category}>{category}</span>
            ))}
          </div>
          <div className="mission-list">
            {missions.map((mission, index) => {
              const latest = latestSubmission(state.submissions, mission.id);
              return (
                <button
                  key={mission.id}
                  className={`mission-pick ${mission.id === selectedMission?.id ? "is-selected" : ""}`}
                  onClick={() => selectMission(mission)}
                  aria-current={
                    mission.id === selectedMission?.id ? "true" : undefined
                  }
                >
                  <span className="mission-pick-index mono">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="mission-pick-copy">
                    <strong>{mission.title}</strong>
                    <small>
                      {mission.category} <i /> {mission.duration}
                    </small>
                  </span>
                  <span
                    className={`mission-pick-state ${latest?.status === "passed" ? "is-passed" : latest ? "needs-revision" : ""}`}
                  >
                    {latest?.status === "passed" ? (
                      <Check size={14} />
                    ) : latest ? (
                      <RotateCcw size={13} />
                    ) : (
                      <ArrowRight size={14} />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mission-catalog-foot">
            <Target size={14} />
            <span>
              {completedCount} submission{completedCount === 1 ? "" : "s"}{" "}
              recorded in this workspace
            </span>
          </div>
        </aside>

        {selectedMission ? (
          <section
            className="mission-main-column"
            aria-label={`${selectedMission.title} mission details`}
          >
            <Panel className="mission-brief-panel">
              <div className="mission-brief-top">
                <div className="mission-tags">
                  <Badge tone="orange">{selectedMission.category}</Badge>
                  <Badge tone="blue">{selectedMission.difficulty}</Badge>
                  {selectedMission.project && (
                    <Badge tone="violet">Portfolio project</Badge>
                  )}
                </div>
                <span className="mission-duration">
                  <Clock3 size={14} />
                  {selectedMission.duration}
                </span>
              </div>
              <div className="mission-brief-title-row">
                <div>
                  <span className="eyebrow">MISSION BRIEF</span>
                  <h2>{selectedMission.title}</h2>
                </div>
                <div className="mission-xp-chip">
                  <Zap size={15} />
                  <strong>+{selectedMission.xp}</strong>
                  <span>XP</span>
                </div>
              </div>
              <p className="mission-description">
                {selectedMission.description}
              </p>
              <div className="mission-brief-box">
                <div className="mission-brief-label">
                  <FileText size={14} />
                  YOUR CHALLENGE
                </div>
                <p>{selectedMission.brief}</p>
              </div>
              <div className="mission-skill-link">
                <div className="mission-skill-icon">
                  <Target size={15} />
                </div>
                <div>
                  <small>SKILL IN FOCUS</small>
                  <strong>
                    {linkedSkill?.name ?? selectedMission.skillId}
                  </strong>
                </div>
                <span className="mission-skill-status">
                  {linkedSkill?.status.replaceAll("_", " ") ?? "exploring"}
                </span>
              </div>
              {selectedMission.resources.length > 0 && (
                <div className="mission-resources">
                  <span className="eyebrow">FREE STARTING POINTS</span>
                  <div>
                    {selectedMission.resources.map((resource) => (
                      <a
                        key={`${resource.title}-${resource.url}`}
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {resource.title}
                        <ExternalLink size={12} />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </Panel>

            <Panel className="mission-rubric-panel">
              <div className="mission-panel-heading">
                <div>
                  <span className="eyebrow">HOW YOUR WORK IS READ</span>
                  <h3>Four dimensions. One clear bar.</h3>
                </div>
                <Badge tone="mint">PASS ≥ {PASS_THRESHOLD}</Badge>
              </div>
              <p className="mission-rubric-intro">
                The weighted rubric is explicit before you submit. Each
                dimension earns a share of 100 points; a total of{" "}
                {PASS_THRESHOLD} or above marks this practice attempt as passed.
              </p>
              <div className="mission-rubric-list">
                {selectedMission.rubric.map((dimension, index) => (
                  <div className="mission-rubric-row" key={dimension.id}>
                    <span className="mission-rubric-number mono">
                      0{index + 1}
                    </span>
                    <div className="mission-rubric-copy">
                      <strong>{dimension.name}</strong>
                      <p>{dimension.guidance}</p>
                    </div>
                    <div className="mission-rubric-weight">
                      <b>{dimension.weight}</b>
                      <small>POINTS</small>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mission-rubric-total">
                <span>WEIGHTED TOTAL</span>
                <div className="mission-weight-track">
                  <i style={{ width: `${PASS_THRESHOLD}%` }} />
                </div>
                <strong>100</strong>
              </div>
            </Panel>

            <Panel className="mission-submit-panel">
              <div className="mission-panel-heading">
                <div>
                  <span className="eyebrow">YOUR EVIDENCE</span>
                  <h3>Make your thinking visible.</h3>
                </div>
                {currentSubmission && (
                  <Badge tone={passed ? "mint" : "orange"}>
                    {passed ? "PASSED" : "REVISION REQUESTED"}
                  </Badge>
                )}
              </div>
              <p className="mission-submit-intro">
                Describe or paste your artifact, explain key decisions, and
                reflect on what you would improve. A rough but thoughtful
                response is a valid starting point.
              </p>
              <label
                className="mission-artifact-label"
                htmlFor="mission-artifact"
              >
                Artifact / reflection
              </label>
              <textarea
                id="mission-artifact"
                className="mission-artifact-input"
                value={artifact}
                onChange={(event) => setArtifact(event.target.value)}
                placeholder="What did you make? What choices did you consider? What did you learn?"
                maxLength={20000}
              />
              <div className="mission-artifact-meta">
                <span>
                  {artifact.length.toLocaleString()} / 20,000 characters · empty
                  submissions are disabled
                </span>
                <button
                  type="button"
                  className="mission-example-button"
                  onClick={() => setArtifact(passingSampleArtifact)}
                >
                  <Sparkles size={13} />
                  Load example
                </button>
              </div>
              <div className="mission-submit-actions">
                <button
                  className="btn btn-primary"
                  type="button"
                  disabled={!artifact.trim()}
                  onClick={submitArtifact}
                >
                  <Send size={15} />
                  {currentSubmission
                    ? "Submit revised artifact"
                    : "Submit for evaluation"}
                  <ArrowRight size={15} />
                </button>
                {currentSubmission && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={downloadArtifact}
                  >
                    <Download size={14} />
                    Download saved artifact
                  </button>
                )}
              </div>
              <div className="mission-honesty-note">
                <LockKeyhole size={15} />
                <p>
                  <strong>Your submission stays part of this workspace.</strong>{" "}
                  The result is practice feedback and self-directed portfolio
                  evidence; it is not formally verified by a school, employer,
                  or accrediting body. There is no external credential or formal
                  verification.
                </p>
              </div>
              <div className="mission-demo-note">
                <Sparkles size={14} />
                <span>
                  <strong>Deterministic practice rubric:</strong> the local
                  evaluator checks textual evidence cues in every engine mode.
                  Gemini guidance, when configured, is separate from this
                  reproducible practice score.
                </span>
              </div>
              <p className="mission-required-disclosure">
                {FORMATIVE_DISCLOSURE}
              </p>
            </Panel>

            {evaluation && (
              <Panel
                className={`mission-result-panel ${passed ? "result-passed" : "result-revision"}`}
                aria-live="polite"
              >
                <div className="mission-result-head">
                  <div>
                    <span className="eyebrow">LATEST EVALUATION</span>
                    <h3>
                      {passed
                        ? "A solid signal. Keep building."
                        : "A useful first pass. Refine and return."}
                    </h3>
                  </div>
                  <div className="mission-total-score">
                    <strong>{evaluation.total}</strong>
                    <span>/100</span>
                  </div>
                </div>
                <div className="mission-outcome-strip">
                  <span className={passed ? "outcome-check" : "outcome-revise"}>
                    {passed ? <Check size={16} /> : <RotateCcw size={15} />}
                  </span>
                  <div>
                    <strong>
                      {passed
                        ? "Passed this practice rubric"
                        : "Revision requested"}
                    </strong>
                    <small>
                      {passed
                        ? `At or above the ${PASS_THRESHOLD}-point threshold.`
                        : `Below the ${PASS_THRESHOLD}-point threshold. Your artifact is still editable above.`}
                    </small>
                  </div>
                  <Link to="/skills" className="mission-view-graph">
                    See graph update
                    <ArrowDownRight size={15} />
                  </Link>
                </div>
                <div className="mission-score-list">
                  {selectedMission.rubric.map((dimension) => {
                    const score = dimensionFor(evaluation, dimension.id);
                    const rawScore = score?.score ?? 0;
                    const maxScore = score?.max || 100;
                    const points = weightedPoints(
                      rawScore,
                      maxScore,
                      dimension.weight,
                    );
                    return (
                      <div className="mission-score-row" key={dimension.id}>
                        <div className="mission-score-top">
                          <strong>{dimension.name}</strong>
                          <span>
                            <b>{Math.round(points)}</b>
                            <small>/{dimension.weight} pts</small>
                          </span>
                        </div>
                        <div className="mission-score-track">
                          <i
                            style={{
                              width: `${Math.max(0, Math.min(100, (rawScore / maxScore) * 100))}%`,
                            }}
                          />
                        </div>
                        <p>
                          {score?.feedback ??
                            "No dimension feedback was provided for this score."}
                        </p>
                      </div>
                    );
                  })}
                </div>
                {evaluation.disclosure && (
                  <p className="mission-eval-disclosure">
                    {evaluation.disclosure}
                  </p>
                )}
              </Panel>
            )}
          </section>
        ) : (
          <Panel className="mission-empty">
            <Sparkles size={24} />
            <h2>No missions available</h2>
            <p>
              The mission catalog is empty right now. Check back after it has
              been added to this workspace.
            </p>
          </Panel>
        )}
      </div>
    </div>
  );
}
