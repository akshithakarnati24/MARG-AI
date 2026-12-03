import {
  useEffect,
  useId,
  useMemo,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type WheelEvent,
} from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Minus, Plus, RotateCcw, X } from "lucide-react";
import type { Evidence, SkillNode, SkillStatus } from "../../types/marg";
import { useMarg } from "../../context/MargContext";
import "../interactive.css";

type ViewBox = { x: number; y: number; width: number; height: number };
type GraphStatus = SkillStatus;

const statusLabels: Record<GraphStatus, string> = {
  interested: "Interested",
  learning: "Learning",
  completed_learning: "Learning complete",
  verified_assignment: "Assignment verified",
  verified_project: "Project verified",
};

function statusClass(status: GraphStatus): string {
  return `evidence-status-${status.replaceAll("_", "-")}`;
}

function viewBoxFor(skills: SkillNode[]): ViewBox {
  if (!skills.length) return { x: 0, y: 0, width: 1000, height: 560 };
  const xs = skills.map((skill) => skill.x);
  const ys = skills.map((skill) => skill.y);
  const minX = Math.min(...xs) - 135;
  const maxX = Math.max(...xs) + 230;
  const minY = Math.min(...ys) - 105;
  const maxY = Math.max(...ys) + 105;
  const width = Math.max(900, maxX - minX);
  const height = Math.max(470, maxY - minY);
  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;
  return { x: centerX - width / 2, y: centerY - height / 2, width, height };
}

function labelLines(value: string, maxLength = 23): string[] {
  const words = value.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    if (!line) line = word;
    else if (`${line} ${word}`.length <= maxLength) line += ` ${word}`;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines
    .slice(0, 2)
    .map((part, index) =>
      index === 1 && lines.length > 2
        ? `${part.slice(0, maxLength - 1)}…`
        : part,
    );
}

function safeArtifactHref(artifact: string): string | null {
  const value = artifact.trim();
  if (!/^https?:\/\//i.test(value)) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value || "Date not recorded";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
    date,
  );
}

function EvidenceInspector({
  skill,
  evidence,
  onClose,
}: {
  skill: SkillNode;
  evidence: Evidence[];
  onClose: () => void;
}) {
  return (
    <aside
      className="evidence-inspector"
      aria-label={`${skill.name} evidence inspector`}
    >
      <div className="evidence-inspector-heading">
        <div>
          <span className="eyebrow">Proof-of-Work Evidence Inspector</span>
          <h3>{skill.name}</h3>
        </div>
        <button
          className="evidence-icon-button"
          type="button"
          onClick={onClose}
          aria-label="Close evidence inspector"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
      <div className="evidence-inspector-status">
        <span
          className={`evidence-status-dot ${statusClass(skill.status)}`}
          aria-hidden="true"
        />
        <span>{statusLabels[skill.status]}</span>
        <span className="evidence-inspector-category">{skill.category}</span>
      </div>
      {evidence.length ? (
        <div className="evidence-record-list">
          {evidence.map((item) => {
            const href = safeArtifactHref(item.artifact);
            return (
              <article className="evidence-record" key={item.id}>
                <div className="evidence-record-title-row">
                  <h4>{item.title}</h4>
                  <span
                    className={`evidence-score-pill ${item.evaluation.passed ? "is-passed" : "is-revision"}`}
                  >
                    {item.evaluation.total}/100
                  </span>
                </div>
                <p className="evidence-record-date">
                  Submitted {formatDate(item.submittedAt)}
                </p>
                {href && (
                  <a
                    className="evidence-artifact-link"
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open submitted artifact{" "}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                )}
                {item.artifact.trim() ? (
                  <details className="evidence-artifact-details">
                    <summary>
                      {href
                        ? "Review artifact reference"
                        : "Review submitted artifact"}
                    </summary>
                    <pre>{item.artifact}</pre>
                  </details>
                ) : (
                  <p className="evidence-artifact-note">
                    No artifact content was attached to this evidence record.
                  </p>
                )}
                <div
                  className="evidence-rubric-list"
                  aria-label="Rubric scores"
                >
                  {item.evaluation.dimensions.map((dimension) => (
                    <div
                      className="evidence-rubric-dimension"
                      key={dimension.id}
                    >
                      <div className="evidence-rubric-row">
                        <span>{dimension.name}</span>
                        <strong>
                          {dimension.score}/{dimension.max}
                        </strong>
                      </div>
                      {dimension.feedback && <p>{dimension.feedback}</p>}
                    </div>
                  ))}
                </div>
                <p className="evidence-disclosure">
                  {item.evaluation.disclosure}
                </p>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="evidence-empty-state">
          <span className="evidence-empty-mark" aria-hidden="true">
            —
          </span>
          <h4>No evidence attached yet</h4>
          <p>
            {skill.status === "interested" || skill.status === "learning"
              ? "This is a learning state, not proof of proficiency. Complete a related assignment or project to add reviewable evidence."
              : "The skill has a progress status, but no proof-of-work artifact is attached here yet."}
          </p>
        </div>
      )}
    </aside>
  );
}

export function SkillEvidenceGraph({ compact = false }: { compact?: boolean }) {
  const { state } = useMarg();
  const skills = state.skills ?? [];
  const evidence = state.evidence ?? [];
  const rawId = useId();
  const patternId = `evidence-grid-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const arrowId = `evidence-arrow-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const initialViewBox = useMemo(() => viewBoxFor(skills), [skills]);
  const [viewBox, setViewBox] = useState<ViewBox>(initialViewBox);
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);
  const panPointer = useState<{ id: number; x: number; y: number } | null>(
    null,
  );
  const activePan = panPointer[0];
  const setActivePan = panPointer[1];

  useEffect(() => {
    setViewBox(initialViewBox);
    setSelectedSkillId(null);
  }, [initialViewBox]);

  const skillById = useMemo(
    () => new Map(skills.map((skill) => [skill.id, skill])),
    [skills],
  );
  const selectedSkill = selectedSkillId
    ? (skillById.get(selectedSkillId) ?? null)
    : null;
  const relatedEvidence = selectedSkill
    ? evidence.filter((item) => item.skillId === selectedSkill.id)
    : [];

  const changeZoom = (factor: number) => {
    setViewBox((current) => {
      const width = Math.min(
        initialViewBox.width * 2.4,
        Math.max(initialViewBox.width * 0.4, current.width * factor),
      );
      const height = width * (current.height / current.width);
      const centerX = current.x + current.width / 2;
      const centerY = current.y + current.height / 2;
      return { x: centerX - width / 2, y: centerY - height / 2, width, height };
    });
  };

  const handleWheel = (event: WheelEvent<SVGSVGElement>) => {
    // Prevent page scrolling only when the pointer is over the graph itself.
    event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const fractionX = (event.clientX - rect.left) / rect.width;
    const fractionY = (event.clientY - rect.top) / rect.height;
    const factor = event.deltaY < 0 ? 0.9 : 1.11;
    setViewBox((current) => {
      const width = Math.min(
        initialViewBox.width * 2.4,
        Math.max(initialViewBox.width * 0.4, current.width * factor),
      );
      const height = width * (current.height / current.width);
      const anchorX = current.x + fractionX * current.width;
      const anchorY = current.y + fractionY * current.height;
      return {
        x: anchorX - fractionX * width,
        y: anchorY - fractionY * height,
        width,
        height,
      };
    });
  };

  const beginPan = (event: PointerEvent<SVGSVGElement>) => {
    const target = event.target as Element;
    if (target.closest('[data-evidence-node="true"]')) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setActivePan({ id: event.pointerId, x: event.clientX, y: event.clientY });
  };

  const movePan = (event: PointerEvent<SVGSVGElement>) => {
    if (!activePan || activePan.id !== event.pointerId) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const deltaX =
      (event.clientX - activePan.x) * (viewBox.width / Math.max(rect.width, 1));
    const deltaY =
      (event.clientY - activePan.y) *
      (viewBox.height / Math.max(rect.height, 1));
    setViewBox((current) => ({
      ...current,
      x: current.x - deltaX,
      y: current.y - deltaY,
    }));
    setActivePan({ id: activePan.id, x: event.clientX, y: event.clientY });
  };

  const endPan = (event: PointerEvent<SVGSVGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
    if (activePan?.id === event.pointerId) setActivePan(null);
  };

  const selectByKeyboard = (event: KeyboardEvent<SVGGElement>, id: string) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setSelectedSkillId(id);
    }
  };

  return (
    <section
      className={`evidence-graph ${compact ? "is-compact" : "is-full"}`}
      aria-label="Skill evidence graph"
    >
      <header className="evidence-graph-header">
        <div>
          <span className="eyebrow">Skill map</span>
          <h2>Learning, connected to proof</h2>
        </div>
        <div className="evidence-graph-actions">
          <Link className="evidence-open-skills" to="/skills">
            All skills <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
          <button
            type="button"
            className="evidence-icon-button"
            onClick={() => changeZoom(0.84)}
            aria-label="Zoom in on skill graph"
            title="Zoom in"
          >
            <Plus size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="evidence-icon-button"
            onClick={() => changeZoom(1.19)}
            aria-label="Zoom out on skill graph"
            title="Zoom out"
          >
            <Minus size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="evidence-icon-button"
            onClick={() => setViewBox(initialViewBox)}
            aria-label="Reset skill graph view"
            title="Reset view"
          >
            <RotateCcw size={15} aria-hidden="true" />
          </button>
        </div>
      </header>
      <div className="evidence-graph-legend" aria-label="Skill status legend">
        {(
          [
            "learning",
            "completed_learning",
            "verified_assignment",
            "verified_project",
          ] as GraphStatus[]
        ).map((status) => (
          <span className="evidence-legend-item" key={status}>
            <i
              className={`evidence-status-dot ${statusClass(status)}`}
              aria-hidden="true"
            />
            {statusLabels[status]}
          </span>
        ))}
      </div>
      <div className="evidence-graph-stage">
        {skills.length ? (
          <svg
            className={`evidence-graph-svg ${activePan ? "is-panning" : ""}`}
            viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`}
            role="group"
            aria-label="Interactive prerequisite skill graph. Drag empty space to pan, use the mouse wheel or zoom buttons to zoom, and select a skill to inspect evidence."
            onPointerDown={beginPan}
            onPointerMove={movePan}
            onPointerUp={endPan}
            onPointerCancel={endPan}
            onWheel={handleWheel}
          >
            <defs>
              <pattern
                id={patternId}
                width="38"
                height="38"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="1" cy="1" r="1" fill="rgba(148,163,184,.18)" />
              </pattern>
              <marker
                id={arrowId}
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 9 5 L 0 9 z" fill="rgba(148,163,184,.48)" />
              </marker>
            </defs>
            <rect
              x={viewBox.x}
              y={viewBox.y}
              width={viewBox.width}
              height={viewBox.height}
              fill={`url(#${patternId})`}
              data-graph-surface="true"
            />
            <g className="evidence-graph-edges" aria-hidden="true">
              {skills.flatMap((skill) =>
                skill.prerequisites.flatMap((prerequisiteId) => {
                  const prerequisite = skillById.get(prerequisiteId);
                  if (!prerequisite) return [];
                  const dx = skill.x - prerequisite.x;
                  const bend = Math.max(32, Math.abs(dx) * 0.38);
                  const direction = dx >= 0 ? 1 : -1;
                  return [
                    <path
                      key={`${prerequisite.id}-${skill.id}`}
                      d={`M ${prerequisite.x} ${prerequisite.y} C ${prerequisite.x + bend * direction} ${prerequisite.y}, ${skill.x - bend * direction} ${skill.y}, ${skill.x} ${skill.y}`}
                      markerEnd={`url(#${arrowId})`}
                    />,
                  ];
                }),
              )}
            </g>
            {skills.map((skill) => {
              const lines = labelLines(skill.name);
              const selected = selectedSkillId === skill.id;
              const linkedProofCount = evidence.filter(
                (item) => item.skillId === skill.id,
              ).length;
              return (
                <g
                  key={skill.id}
                  className={`evidence-graph-node ${statusClass(skill.status)} ${selected ? "is-selected" : ""}`}
                  transform={`translate(${skill.x} ${skill.y})`}
                  role="button"
                  tabIndex={0}
                  aria-pressed={selected}
                  aria-label={`${skill.name}, ${statusLabels[skill.status]}. ${linkedProofCount ? `${linkedProofCount} evidence record${linkedProofCount === 1 ? "" : "s"}.` : "No evidence attached."} Select to inspect.`}
                  data-evidence-node="true"
                  onClick={() => setSelectedSkillId(skill.id)}
                  onKeyDown={(event) => selectByKeyboard(event, skill.id)}
                >
                  <circle className="evidence-node-halo" r="31" />
                  <circle className="evidence-node-core" r="22" />
                  <circle className="evidence-node-center" r="3" />
                  <text
                    className="evidence-node-label"
                    x="36"
                    y={lines.length > 1 ? -4 : 4}
                  >
                    {lines.map((line, index) => (
                      <tspan
                        key={`${skill.id}-${index}`}
                        x="36"
                        dy={index === 0 ? 0 : 15}
                      >
                        {line}
                      </tspan>
                    ))}
                  </text>
                  <text
                    className="evidence-node-category"
                    x="36"
                    y={lines.length > 1 ? 28 : 21}
                  >
                    {skill.category}
                  </text>
                </g>
              );
            })}
          </svg>
        ) : (
          <div className="evidence-graph-empty">
            <span className="evidence-empty-mark" aria-hidden="true">
              —
            </span>
            <h3>Your skill map is taking shape</h3>
            <p>
              As skills are added to your learning plan, their prerequisites and
              evidence will appear here.
            </p>
            <Link className="evidence-open-skills" to="/skills">
              Explore skills <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        )}
        {selectedSkill && (
          <EvidenceInspector
            skill={selectedSkill}
            evidence={relatedEvidence}
            onClose={() => setSelectedSkillId(null)}
          />
        )}
      </div>
      {!compact && (
        <p className="evidence-graph-hint">
          Prerequisite arrows show learning sequence. Select any node to review
          its status and attached evidence.
        </p>
      )}
    </section>
  );
}
