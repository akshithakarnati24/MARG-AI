import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Clock3,
  Fingerprint,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useMarg } from "../context/MargContext";
import { PageHeader, Panel } from "../components/ui";

const interests = [
  "Technology",
  "Design & creativity",
  "Business & economics",
  "Science & research",
  "People & society",
  "Sustainability",
];
export function OnboardingPage() {
  const { state, dispatch } = useMarg();
  const navigate = useNavigate();
  const [name, setName] = useState(state.profile.name || ""),
    [grade, setGrade] = useState(state.profile.grade || "Class 10"),
    [hours, setHours] = useState(state.profile.weeklyHours || 5),
    [selected, setSelected] = useState(state.profile.interests),
    [behavioral, setBehavioral] = useState(state.profile.behavioralOptIn);
  function toggle(interest: string) {
    setSelected((old) =>
      old.includes(interest)
        ? old.filter((i) => i !== interest)
        : [...old, interest],
    );
  }
  function submit(event: React.FormEvent) {
    event.preventDefault();
    dispatch({
      type: "SET_PROFILE",
      profile: {
        name: name.trim().slice(0, 30),
        grade,
        weeklyHours: hours,
        interests: selected,
        behavioralOptIn: behavioral,
      },
    });
    navigate("/dna");
  }
  return (
    <>
      <PageHeader
        eyebrow="YOUR JOURNEY STARTS WITH YOU"
        title={
          <>
            A little context.
            <br />
            <span className="gradient-text">A lot of possibility.</span>
          </>
        }
        description="No perfect answers needed. Just a starting point we can adapt together."
      />
      <div className="onboarding-layout">
        <Panel className="onboarding-form">
          <div className="form-progress">
            <span className="form-progress-active">
              01 <strong>Your starting point</strong>
            </span>
            <i />
            <span>
              02 <strong>Career DNA</strong>
            </span>
            <i />
            <span>
              03 <strong>Your direction</strong>
            </span>
          </div>
          <form onSubmit={submit}>
            <label className="field-label" htmlFor="student-name">
              What should we call you?<span>An alias is absolutely fine.</span>
            </label>
            <input
              id="student-name"
              className="input"
              autoComplete="off"
              maxLength={30}
              placeholder="Your first name or alias"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <div className="form-row">
              <div>
                <label className="field-label" htmlFor="grade-stage">
                  Your chapter right now
                </label>
                <select
                  id="grade-stage"
                  className="input"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                >
                  <option>Class 9</option>
                  <option>Class 10</option>
                  <option>Class 11</option>
                  <option>Class 12</option>
                  <option>Exploring after school</option>
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="weekly-hours">
                  Room to explore each week
                </label>
                <select
                  id="weekly-hours"
                  className="input"
                  value={hours}
                  onChange={(e) => setHours(Number(e.target.value))}
                >
                  {[2, 3, 5, 7, 10, 14].map((h) => (
                    <option key={h} value={h}>
                      {h} hours / week
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <label className="field-label">
              What sparks your curiosity?
              <span>Pick a few, or leave room to discover.</span>
            </label>
            <div className="interest-grid">
              {interests.map((interest) => (
                <button
                  key={interest}
                  type="button"
                  className={`interest-chip ${selected.includes(interest) ? "selected" : ""}`}
                  onClick={() => toggle(interest)}
                  aria-pressed={selected.includes(interest)}
                >
                  {interest}
                  {selected.includes(interest) && <Check size={13} />}
                </button>
              ))}
            </div>
            <div className="behavioral-opt">
              <div className="flex-between">
                <div>
                  <strong>Let your learning patterns help</strong>
                  <span>Optional behavioral indicators</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={behavioral}
                  aria-label="Opt in to behavioral learning indicators"
                  className={`toggle ${behavioral ? "on" : ""}`}
                  onClick={() => setBehavioral(!behavioral)}
                >
                  <span />
                </button>
              </div>
              <p>
                If enabled, MARG can use completed tasks and in-app practice
                choices to suggest your next step. No browsing history, camera,
                location, or background tracking. You can turn this off here
                anytime.
              </p>
            </div>
            <button className="btn btn-primary btn-large" type="submit">
              {state.onboardingComplete
                ? "Save & explore your DNA"
                : "Let’s find your signals"}
              <ArrowRight size={16} />
            </button>
            <p className="form-footnote">
              <ShieldCheck size={13} />
              Saved only in this browser. No account required.
            </p>
          </form>
        </Panel>
        <aside className="onboarding-aside">
          <div className="onboard-art">
            <div className="orbital-ring ring-a" />
            <div className="orbital-ring ring-b" />
            <div className="onboard-art-core">
              <Fingerprint size={48} />
            </div>
            <div className="orbital-satellite satellite-a">
              <Sparkles size={18} />
            </div>
            <div className="orbital-satellite satellite-b">
              <Clock3 size={18} />
            </div>
          </div>
          <span className="eyebrow">A STARTING POINT, NOT A BOX</span>
          <h2>
            You’re more than
            <br />a stream or a score.
          </h2>
          <p>
            Your interests will evolve. Your roadmap should too. We only ask for
            what helps us make your next step more useful.
          </p>
          <div className="privacy-list">
            <span>
              <Check size={14} />
              No full name or date of birth
            </span>
            <span>
              <Check size={14} />
              No phone or school address
            </span>
            <span>
              <Check size={14} />
              No data sold or shared automatically
            </span>
          </div>
        </aside>
      </div>
    </>
  );
}
