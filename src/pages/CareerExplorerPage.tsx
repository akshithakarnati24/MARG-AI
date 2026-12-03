import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronRight,
  Code2,
  Compass,
  GitCompareArrows,
  Globe2,
  Layers3,
  Leaf,
  Lightbulb,
  Microscope,
  Palette,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { pathways, streamLabel } from "../data/indianPathways";
import { Badge, PageHeader, Panel } from "../components/ui";
import type { Pathway } from "../types/marg";

const icons = [Code2, Palette, BarChart3, Leaf, Microscope, Globe2];
export function CareerExplorerPage() {
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get("q") || ""),
    [category, setCategory] = useState("All pathways"),
    [comparison, setComparison] = useState<string[]>([]),
    [detail, setDetail] = useState<Pathway | null>(null),
    [showCompare, setShowCompare] = useState(false);
  const categories = [
    "All pathways",
    ...new Set(pathways.map((pathway) => pathway.category)),
  ];
  const results = useMemo(
    () =>
      pathways.filter(
        (pathway) =>
          (category === "All pathways" || pathway.category === category) &&
          `${pathway.name} ${pathway.role} ${pathway.summary} ${pathway.skills.join(" ")}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [category, query],
  );
  const selected = pathways.filter((pathway) =>
    comparison.includes(pathway.id),
  );
  function toggle(id: string) {
    setComparison((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : previous.length < 3
          ? [...previous, id]
          : [previous[1], previous[2], id],
    );
  }
  return (
    <>
      <PageHeader
        eyebrow="SIGNAL 02 / EXPAND YOUR POSSIBILITIES"
        title={
          <>
            There’s more than one
            <br />
            <span className="gradient-text">way to make your mark.</span>
          </>
        }
        description="Look beyond the job title. Explore the problems you could solve, the skills you could build, and the paths that get you there."
        action={
          <Badge tone="blue">
            <Compass size={12} />
            {pathways.length} STARTING POINTS
          </Badge>
        }
      />
      <div className="explorer-toolbar">
        <div className="explorer-search">
          <Search size={16} />
          <input
            aria-label="Search careers and skills"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a career, curiosity, or skill…"
          />
          {query && (
            <button aria-label="Clear search" onClick={() => setQuery("")}>
              <X size={14} />
            </button>
          )}
        </div>
        <div className="explorer-toolbar-note">
          <SlidersHorizontal size={13} />
          Explore without a fixed label
        </div>
      </div>
      <div className="explorer-categories" aria-label="Filter career domains">
        {categories.map((item) => (
          <button
            key={item}
            className={item === category ? "selected" : ""}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="explorer-results-heading">
        <span>{results.length} pathways to get curious about</span>
        <span className="mono">
          NO ONE PERFECT MATCH. MANY GOOD POSSIBILITIES.
        </span>
      </div>
      <div className="pathways-grid">
        {results.map((pathway) => {
          const index = pathways.indexOf(pathway);
          const Icon = icons[index % icons.length];
          return (
            <Panel
              className={`pathway-card ${comparison.includes(pathway.id) ? "pathway-selected" : ""}`}
              key={pathway.id}
            >
              <div className="flex-between">
                <div
                  className="pathway-icon"
                  style={{
                    color: pathway.color,
                    background: `${pathway.color}0D`,
                    borderColor: `${pathway.color}26`,
                  }}
                >
                  <Icon size={22} />
                </div>
                <button
                  className={`compare-toggle ${comparison.includes(pathway.id) ? "selected" : ""}`}
                  onClick={() => toggle(pathway.id)}
                  aria-label={`${comparison.includes(pathway.id) ? "Remove" : "Add"} ${pathway.name} ${comparison.includes(pathway.id) ? "from" : "to"} comparison`}
                  aria-pressed={comparison.includes(pathway.id)}
                >
                  {comparison.includes(pathway.id) ? (
                    <Check size={12} />
                  ) : (
                    <Plus size={12} />
                  )}
                  Compare
                </button>
              </div>
              <span className="pathway-category mono">
                {pathway.category.toUpperCase()}
              </span>
              <h2>{pathway.name}</h2>
              <h3>{pathway.role}</h3>
              <p>{pathway.summary}</p>
              <div className="pathway-skills">
                {pathway.skills.slice(0, 3).map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
              <div className="pathway-card-bottom">
                <div>
                  <span>STREAM CONNECTIONS</span>
                  <strong>
                    {pathway.streams.map(streamLabel).join(" · ")}
                  </strong>
                </div>
                <button
                  className="pathway-open"
                  onClick={() => setDetail(pathway)}
                  aria-label={`Explore ${pathway.name}`}
                >
                  <ArrowRight size={17} />
                </button>
              </div>
            </Panel>
          );
        })}
      </div>
      {!results.length && (
        <Panel className="explorer-no-results">
          <Search size={28} />
          <h3>No pathways match that signal yet.</h3>
          <p>
            Try a broader skill or clear the filters to explore another angle.
          </p>
          <button
            className="btn btn-secondary"
            onClick={() => {
              setQuery("");
              setCategory("All pathways");
            }}
          >
            Reset exploration
          </button>
        </Panel>
      )}
      <div className="explorer-note">
        <Lightbulb size={15} />
        <p>
          These are starting points, not suitability predictions. Stream and
          entrance eligibility vary by institution. Check the official
          requirements before choosing subjects.
        </p>
      </div>
      {comparison.length > 0 && (
        <div className="compare-tray">
          <div>
            <GitCompareArrows size={19} />
            <span>
              <strong>{comparison.length} pathways in view</strong>
              <small>
                {selected.map((pathway) => pathway.name).join(" + ")}
              </small>
            </span>
          </div>
          <div className="button-row">
            <button
              className="btn btn-ghost btn-small"
              onClick={() => {
                setComparison([]);
                setShowCompare(false);
              }}
            >
              Clear
            </button>
            <button
              className="btn btn-primary"
              disabled={comparison.length < 2}
              onClick={() => setShowCompare(true)}
            >
              Compare pathways
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}
      {detail && (
        <div
          className="dialog-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) setDetail(null);
          }}
        >
          <section
            className="pathway-detail-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pathway-detail-title"
          >
            <div className="flex-between">
              <Badge tone="blue">PATHWAY SPOTLIGHT</Badge>
              <button
                className="icon-btn"
                onClick={() => setDetail(null)}
                aria-label="Close pathway spotlight"
              >
                <X size={18} />
              </button>
            </div>
            <h2 id="pathway-detail-title">{detail.name}</h2>
            <h3>{detail.role}</h3>
            <p>{detail.summary}</p>
            <div className="pathway-detail-section">
              <span className="eyebrow">WHAT YOU COULD BUILD</span>
              <p>{detail.outlook}</p>
            </div>
            <div className="pathway-detail-section">
              <span className="eyebrow">FOUNDATIONS TO EXPLORE</span>
              <div className="pathway-skills">
                {detail.skills.map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
            </div>
            <div className="pathway-detail-section">
              <span className="eyebrow">
                POSSIBLE STREAMS & ENTRANCE ROUTES
              </span>
              <p>
                {detail.streams.map(streamLabel).join(" / ")} ·{" "}
                {detail.entrance}
              </p>
              <small>
                Informational only. Exam eligibility does not automatically
                imply eligibility for every participating institution.
              </small>
            </div>
            <div className="pathway-detail-links">
              {detail.resources.map((resource) => (
                <a
                  href={resource.url}
                  key={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {resource.title}
                  <ArrowUpRight size={13} />
                </a>
              ))}
            </div>
            <Link
              className="btn btn-primary"
              to={`/simulator?pathway=${detail.id}`}
            >
              Try this direction on
              <ArrowRight size={14} />
            </Link>
          </section>
        </div>
      )}
      {showCompare && (
        <div
          className="dialog-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) setShowCompare(false);
          }}
        >
          <section
            className="pathway-comparison-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pathway-compare-title"
          >
            <div className="flex-between">
              <div>
                <span className="eyebrow">POSSIBILITY, SIDE BY SIDE</span>
                <h2 id="pathway-compare-title">
                  Different paths. Your choice.
                </h2>
              </div>
              <button
                className="icon-btn"
                onClick={() => setShowCompare(false)}
                aria-label="Close career comparison"
              >
                <X size={18} />
              </button>
            </div>
            <div
              className="comparison-columns"
              style={{
                gridTemplateColumns: `repeat(${selected.length},minmax(0,1fr))`,
              }}
            >
              {selected.map((pathway) => (
                <div className="comparison-column" key={pathway.id}>
                  <h3>{pathway.name}</h3>
                  <Badge tone="blue">{pathway.category}</Badge>
                  <div>
                    <span className="eyebrow">THE WORK</span>
                    <p>{pathway.role}</p>
                  </div>
                  <div>
                    <span className="eyebrow">FOUNDATIONS</span>
                    <p>{pathway.skills.join(", ")}</p>
                  </div>
                  <div>
                    <span className="eyebrow">STREAM CONNECTIONS</span>
                    <p>{pathway.streams.map(streamLabel).join(" / ")}</p>
                  </div>
                  <div>
                    <span className="eyebrow">ENTRANCE EXPLORATION</span>
                    <p>{pathway.entrance}</p>
                  </div>
                  <Link
                    to={`/simulator?pathway=${pathway.id}`}
                    className="text-link"
                  >
                    Step into the simulator
                    <ArrowRight size={12} />
                  </Link>
                </div>
              ))}
            </div>
            <p className="micro-copy">
              Career pathways are illustrative. No rankings or job-market
              probabilities are inferred from your profile.
            </p>
          </section>
        </div>
      )}
    </>
  );
}
