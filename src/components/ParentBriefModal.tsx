import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { Check, ClipboardCopy, Download, ShieldCheck, X } from "lucide-react";
import type { Evidence, MargState } from "../types/marg";
import { pathways } from "../data/pathways";
import { calculateReadiness } from "../utils/readinessMath";
import { useMarg } from "../context/MargContext";
import "./interactive.css";

function readableDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value || "Not recorded"
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

function openableArtifact(artifact: string): string | null {
  const value = artifact.trim();
  if (!/^https?:\/\/[^\s]+$/i.test(value)) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function createBriefText(
  state: MargState,
  readiness: number,
  direction: string,
): string {
  const skillsById = new Map(
    state.skills.map((skill) => [skill.id, skill.name]),
  );
  const planLines = state.plan.length
    ? state.plan
        .map(
          (day) =>
            `- ${day.day}: ${day.title} (${day.minutes} min; ${day.done ? "complete" : "planned"})`,
        )
        .join("\n")
    : "- No learning plan is available yet.";
  const evidenceLines = state.evidence.length
    ? [...state.evidence]
        .sort(
          (a, b) =>
            new Date(b.submittedAt).getTime() -
            new Date(a.submittedAt).getTime(),
        )
        .map(
          (item) =>
            `- ${item.title} — ${skillsById.get(item.skillId) ?? "Skill"}; ${readableDate(item.submittedAt)}; rubric result ${item.evaluation.total}/100 (${item.evaluation.passed ? "passed" : "revision requested"})`,
        )
        .join("\n")
    : "- No proof-of-work evidence has been recorded.";
  const profileLines = [
    `Name or alias: ${state.profile.name || "Not provided"}`,
    `Grade / learning stage: ${state.profile.grade || "Not provided"}`,
    `Weekly learning time: ${state.profile.weeklyHours} hours`,
    `Broad interests: ${state.profile.interests.length ? state.profile.interests.join(", ") : "Not provided"}`,
  ].join("\n");
  return [
    "MARG — FAMILY LEARNING BRIEF",
    `Prepared: ${new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(new Date())}`,
    "",
    "PROFILE",
    profileLines,
    "",
    `CURRENT DIRECTION: ${direction}`,
    `COMPUTED READINESS: ${readiness}%`,
    "Readiness is a weighted summary of skill progress, not a probability or prediction.",
    "",
    "LEARNING PLAN",
    planLines,
    "",
    "RECORDED EVIDENCE",
    evidenceLines,
    "",
    "DISCLOSURE",
    "This learning summary supports planning and reflection. It is not a formal accreditation, qualification, psychometric diagnosis, or admission guarantee. Evidence and rubric feedback should be reviewed in their learning context.",
    "Nothing is sent automatically. This file is prepared only when you choose to export it.",
  ].join("\n");
}

function artifactHref(evidence: Evidence): string | null {
  return openableArtifact(evidence.artifact);
}

export function ParentBriefModal({ onClose }: { onClose: () => void }) {
  const { state } = useMarg();
  const [consented, setConsented] = useState(false);
  const [notice, setNotice] = useState("");
  const [copyError, setCopyError] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const computedReadiness = calculateReadiness(state.skills);
  const direction =
    pathways.find((pathway) => pathway.id === state.direction)?.name ??
    state.direction ??
    "Not selected";
  const summary = useMemo(
    () => createBriefText(state, computedReadiness, direction),
    [state, computedReadiness, direction],
  );
  const skillsById = useMemo(
    () => new Map(state.skills.map((skill) => [skill.id, skill.name])),
    [state.skills],
  );
  const evidenceItems = useMemo(
    () =>
      [...state.evidence].sort(
        (a, b) =>
          new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime(),
      ),
    [state.evidence],
  );

  useEffect(() => {
    closeRef.current?.focus();
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not(:disabled), a[href], input:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (
        event.shiftKey &&
        (document.activeElement === first ||
          !dialogRef.current.contains(document.activeElement))
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last ||
          !dialogRef.current.contains(document.activeElement))
      ) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const copyBrief = async () => {
    if (!consented) return;
    setNotice("");
    setCopyError(false);
    try {
      if (!navigator.clipboard?.writeText)
        throw new Error("Clipboard access is unavailable in this browser.");
      await navigator.clipboard.writeText(summary);
      setNotice("Brief copied to your clipboard on this device.");
    } catch {
      setCopyError(true);
      setNotice(
        "Could not access the clipboard. You can still review this summary or use Export .txt.",
      );
    }
  };

  const exportBrief = () => {
    if (!consented) return;
    setNotice("");
    setCopyError(false);
    try {
      const blob = new Blob([summary], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "marg-family-learning-brief.txt";
      anchor.style.display = "none";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNotice("A plain-text brief has been downloaded to this device.");
    } catch {
      setCopyError(true);
      setNotice("The brief could not be exported. Please try again.");
    }
  };

  const dismissBackdrop = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) onClose();
  };

  return (
    <div className="brief-backdrop" onMouseDown={dismissBackdrop}>
      <div
        className="brief-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="brief-dialog-title"
        aria-describedby="brief-dialog-description"
        ref={dialogRef}
      >
        <header className="brief-header">
          <div className="brief-heading-icon">
            <ShieldCheck size={19} aria-hidden="true" />
          </div>
          <div className="brief-heading-copy">
            <span className="eyebrow">
              Family review · private to this device
            </span>
            <h2 id="brief-dialog-title">
              A clear view of the learning journey
            </h2>
            <p id="brief-dialog-description">
              Review what will be included before you choose to copy or export
              it.
            </p>
          </div>
          <button
            ref={closeRef}
            className="brief-close-button"
            type="button"
            onClick={onClose}
            aria-label="Close parent brief"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div className="brief-content">
          <section
            className="brief-profile-panel"
            aria-labelledby="brief-profile-title"
          >
            <div className="brief-section-heading">
              <div>
                <span className="eyebrow">Reviewable preview</span>
                <h3 id="brief-profile-title">Profile & direction</h3>
              </div>
              <span className="brief-readiness-chip">
                {computedReadiness}% readiness
              </span>
            </div>
            <div className="brief-profile-grid">
              <div>
                <span>Name / alias</span>
                <strong>{state.profile.name || "Not provided"}</strong>
              </div>
              <div>
                <span>Grade / stage</span>
                <strong>{state.profile.grade || "Not provided"}</strong>
              </div>
              <div>
                <span>Weekly time</span>
                <strong>{state.profile.weeklyHours} hours</strong>
              </div>
              <div>
                <span>Broad interests</span>
                <strong>
                  {state.profile.interests.length
                    ? state.profile.interests.join(", ")
                    : "Not provided"}
                </strong>
              </div>
            </div>
            <div className="brief-direction-row">
              <span>Current direction</span>
              <strong>{state.direction || "Not selected"}</strong>
            </div>
            <p className="brief-readiness-note">
              Readiness is computed from weighted skill progress (interested 0%,
              learning 15%, learning complete 35%, assignment verified 75%,
              project verified 100%). It is not a probability or prediction.
            </p>
          </section>

          <section
            className="brief-plan-section"
            aria-labelledby="brief-plan-title"
          >
            <div className="brief-section-heading">
              <div>
                <span className="eyebrow">Next steps</span>
                <h3 id="brief-plan-title">Learning plan</h3>
              </div>
              <span className="brief-count">{state.plan.length} planned</span>
            </div>
            {state.plan.length ? (
              <ol className="brief-plan-list">
                {state.plan.map((day, index) => (
                  <li
                    key={`${day.day}-${index}`}
                    className={day.done ? "is-done" : ""}
                  >
                    <span className="brief-plan-marker">
                      {day.done ? (
                        <Check size={12} aria-hidden="true" />
                      ) : (
                        String(index + 1).padStart(2, "0")
                      )}
                    </span>
                    <span className="brief-plan-copy">
                      <strong>{day.title}</strong>
                      <small>
                        {day.day} · {day.minutes} min
                      </small>
                    </span>
                    <span className="brief-plan-status">
                      {day.done ? "Complete" : "Planned"}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="brief-empty-note">
                No learning plan is available yet.
              </p>
            )}
          </section>

          <section
            className="brief-evidence-section"
            aria-labelledby="brief-evidence-title"
          >
            <div className="brief-section-heading">
              <div>
                <span className="eyebrow">Work to review</span>
                <h3 id="brief-evidence-title">Recorded evidence</h3>
              </div>
              <span className="brief-count">
                {evidenceItems.length} item
                {evidenceItems.length === 1 ? "" : "s"}
              </span>
            </div>
            {evidenceItems.length ? (
              <ul className="brief-evidence-list">
                {evidenceItems.map((item) => {
                  const href = artifactHref(item);
                  return (
                    <li key={item.id}>
                      <div className="brief-evidence-icon">
                        <ClipboardCopy size={15} aria-hidden="true" />
                      </div>
                      <div className="brief-evidence-copy">
                        <strong>{item.title}</strong>
                        <span>
                          {skillsById.get(item.skillId) ?? "Skill"} ·{" "}
                          {readableDate(item.submittedAt)}
                        </span>
                        {href && (
                          <a href={href} target="_blank" rel="noreferrer">
                            Open artifact
                          </a>
                        )}
                        <small>
                          {item.evaluation.total}/100 rubric result ·{" "}
                          {item.evaluation.passed
                            ? "Passed"
                            : "Revision requested"}
                        </small>
                      </div>
                      <span
                        className={`brief-result-tag ${item.evaluation.passed ? "is-passed" : "is-revision"}`}
                      >
                        {item.evaluation.total}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="brief-empty-note">
                No proof-of-work evidence has been recorded yet. Learning
                progress is not represented as proof.
              </p>
            )}
          </section>

          <div className="brief-disclosure">
            <span className="brief-disclosure-mark" aria-hidden="true">
              i
            </span>
            <p>
              <strong>Important context.</strong> This is a learning-support
              summary, not a formal accreditation, qualification, psychometric
              diagnosis, or admission guarantee. Review rubric feedback and
              artifacts in context.
            </p>
          </div>

          <label className="brief-consent-row">
            <input
              type="checkbox"
              checked={consented}
              onChange={(event) => {
                setConsented(event.target.checked);
                setNotice("");
                setCopyError(false);
              }}
            />
            <span>
              <strong>
                I consent to copy or export this summary on this device.
              </strong>
              <small>
                Only the profile, direction, plan, readiness summary and
                recorded evidence shown above are included. No email, phone
                number or hidden behavioral data is added.
              </small>
            </span>
          </label>
          <p className="brief-local-note">
            <ShieldCheck size={14} aria-hidden="true" /> Nothing is sent
            automatically. Copy and export happen only when you choose an
            action.
          </p>
          {notice && (
            <p
              className={`brief-action-notice ${copyError ? "has-error" : ""}`}
              role="status"
              aria-live="polite"
            >
              {notice}
            </p>
          )}
        </div>

        <footer className="brief-footer">
          <button
            className="brief-secondary-button"
            type="button"
            onClick={onClose}
          >
            Close preview
          </button>
          <div className="brief-export-actions">
            <button
              className="brief-copy-button"
              type="button"
              onClick={copyBrief}
              disabled={!consented}
            >
              <ClipboardCopy size={15} aria-hidden="true" /> Copy brief
            </button>
            <button
              className="brief-export-button"
              type="button"
              onClick={exportBrief}
              disabled={!consented}
            >
              <Download size={15} aria-hidden="true" /> Export .txt
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
