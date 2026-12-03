// @vitest-environment jsdom
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { MargProvider, margReducer, useMarg } from "../context/MargContext";
import { createInitialState } from "../data/ananyaDemoSeed";
import { missions } from "../data/missionsCatalog";
import { STORAGE_KEY } from "../services/storage/localStorageAdapter";
import { calculateReadiness } from "../utils/readinessMath";
import { ParentBriefModal } from "../components/ParentBriefModal";
import { AgentActionCard } from "../components/ui";
import { DemoJourneyBar } from "../components/AppShell";
import { SkillEvidenceGraph } from "../components/graph/SkillEvidenceGraph";
import { MissionModePage } from "../pages/MissionModePage";
import { OnboardingPage } from "../pages/OnboardingPage";
import { CareerDnaPage } from "../pages/CareerDnaPage";
import { CareerExplorerPage } from "../pages/CareerExplorerPage";
import { FutureSimulatorPage } from "../pages/FutureSimulatorPage";
import { RoadmapPage } from "../pages/RoadmapPage";
import { MicroSimPlayer } from "../components/MicroSimPlayer";
import { microSimulations } from "../data/microSimulations";
import { pathways } from "../data/pathways";
import type { MargState } from "../types/marg";

function StateProbe() {
  const { state } = useMarg();
  return <output data-testid="state">{JSON.stringify(state)}</output>;
}
function readState(): MargState {
  return JSON.parse(
    screen.getByTestId("state").textContent || "{}",
  ) as MargState;
}
function mount(
  children: React.ReactNode,
  state = createInitialState(true),
  route = "/dashboard",
) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  return render(
    <MemoryRouter initialEntries={[route]}>
      <MargProvider>
        {children}
        <StateProbe />
      </MargProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
  HTMLElement.prototype.scrollIntoView = vi.fn();
  vi.stubGlobal(
    "fetch",
    vi.fn().mockRejectedValue(new Error("No network in interaction tests")),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("student-controlled interaction loop", () => {
  it("onboards a fresh alias and exposes actual calibration sliders, not an empty DNA screen", () => {
    mount(
      <Routes>
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/dna" element={<CareerDnaPage />} />
      </Routes>,
      createInitialState(false),
      "/onboarding",
    );
    fireEvent.change(screen.getByLabelText(/What should we call you/i), {
      target: { value: "Isha" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Let’s find your signals/i }),
    );
    expect(readState().profile.name).toBe("Isha");
    expect(readState().profile.behavioralOptIn).toBe(false);
    const sliders = screen.getAllByRole("slider");
    expect(sliders.length).toBeGreaterThan(0);
    fireEvent.change(sliders[0], { target: { value: "80" } });
    fireEvent.click(
      screen.getByRole("button", { name: /Save my calibration/i }),
    );
    expect(readState().traits[0].value).toBe(80);
    expect(readState().dnaCalibrated).toBe(true);
  });

  it("revises weak work without readiness inflation, then persists passing evidence from the real mission controls", () => {
    const initial = createInitialState(false);
    initial.profile = {
      name: "Isha",
      grade: "Class 10",
      weeklyHours: 3,
      interests: [],
      behavioralOptIn: false,
    };
    mount(<MissionModePage />, initial, `/missions?mission=${missions[0].id}`);
    const submit = screen.getByRole("button", {
      name: /Submit for evaluation/i,
    }) as HTMLButtonElement;
    expect(submit.disabled).toBe(true);
    fireEvent.change(screen.getByLabelText("Artifact / reflection"), {
      target: { value: "I made a poster." },
    });
    fireEvent.click(submit);
    expect(readState().submissions.at(-1)?.status).toBe("revision_requested");
    expect(calculateReadiness(readState().skills)).toBe(
      calculateReadiness(initial.skills),
    );
    expect(readState().evidence).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: /Load example/i }));
    fireEvent.click(
      screen.getByRole("button", { name: /Submit revised artifact/i }),
    );
    expect(readState().submissions.at(-1)?.status).toBe("passed");
    expect(readState().evidence).toHaveLength(1);
    expect(calculateReadiness(readState().skills)).toBeGreaterThan(0);
    expect(
      JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}").evidence,
    ).toHaveLength(1);
  });

  it("does not copy or enable parent export until the student explicitly consents", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    mount(<ParentBriefModal onClose={() => undefined} />);
    const copy = screen.getByRole("button", {
      name: /Copy brief/i,
    }) as HTMLButtonElement;
    const exportButton = screen.getByRole("button", {
      name: /Export .txt/i,
    }) as HTMLButtonElement;
    expect(copy.disabled).toBe(true);
    expect(exportButton.disabled).toBe(true);
    fireEvent.click(copy);
    expect(writeText).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("checkbox"));
    expect(copy.disabled).toBe(false);
    expect(exportButton.disabled).toBe(false);
    fireEvent.click(copy);
    await waitFor(() => expect(writeText).toHaveBeenCalledOnce());
    expect(writeText.mock.calls[0][0]).toContain("COMPUTED READINESS:");
    expect(writeText.mock.calls[0][0]).toContain(
      "Nothing is sent automatically",
    );
    fireEvent.click(screen.getByRole("checkbox"));
    expect(copy.disabled).toBe(true);
  });

  it("requires Approve & Apply in the action card before a proposed roadmap can mutate", () => {
    const initial = createInitialState(true);
    const pending = margReducer(initial, { type: "PROPOSE_ACTION" });
    mount(<AgentActionCard action={pending.agentActions[0]} />, pending);
    expect(readState().plan).toEqual(initial.plan);
    const proposal = screen.getByRole("list", {
      name: "Full roadmap proposal",
      hidden: true,
    });
    expect(
      within(proposal).getAllByRole("listitem", { hidden: true }),
    ).toHaveLength(7);
    fireEvent.click(screen.getByRole("button", { name: "Approve & Apply" }));
    expect(readState().plan).toEqual(pending.agentActions[0].proposedPlan);
    expect(readState().adaptations).toHaveLength(1);
    expect(readState().agentActions[0].status).toBe("approved");
  });

  it("dismisses a proposed roadmap without applying any task changes", () => {
    const initial = createInitialState(true);
    const pending = margReducer(initial, { type: "PROPOSE_ACTION" });
    mount(<AgentActionCard action={pending.agentActions[0]} />, pending);
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(readState().plan).toEqual(initial.plan);
    expect(readState().adaptations).toHaveLength(0);
    expect(readState().agentActions[0].status).toBe("dismissed");
  });

  it("zooms the actual SVG and opens a proof inspector with the artifact and rubric feedback", () => {
    const view = mount(<SkillEvidenceGraph />);
    const graph = view.container.querySelector(".evidence-graph-svg")!;
    const originalBox = graph.getAttribute("viewBox");
    fireEvent.click(
      screen.getByRole("button", { name: "Zoom in on skill graph" }),
    );
    expect(graph.getAttribute("viewBox")).not.toBe(originalBox);
    fireEvent.click(
      screen.getByRole("button", { name: "Reset skill graph view" }),
    );
    expect(graph.getAttribute("viewBox")).toBe(originalBox);
    fireEvent.click(
      screen.getByRole("button", {
        name: /Human-centered Design, Assignment verified/i,
      }),
    );
    const inspector = screen.getByRole("complementary", {
      name: /evidence inspector/i,
    });
    expect(inspector).toBeTruthy();
    expect(
      within(inspector).getByText(
        /Example field note: Two fictional students/i,
      ),
    ).toBeTruthy();
    expect(
      within(inspector).getByText(
        /compares alternatives and names a trade-off/i,
      ),
    ).toBeTruthy();
  });

  it("executes all 13 visible demo steps, replacing generic Next with an explicit diff-backed approval at the mutation step", () => {
    const initial = createInitialState(true);
    const clipboard = vi.fn();
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: clipboard },
    });
    mount(<DemoJourneyBar />, initial);
    for (let index = 0; index < 13; index += 1) {
      if (index === 9) {
        expect(readState().plan).toEqual(initial.plan);
        expect(
          screen.getByLabelText("Review the proposed demo roadmap change"),
        ).toBeTruthy();
        expect(screen.queryByRole("button", { name: "Next step" })).toBeNull();
        fireEvent.click(
          screen.getByRole("button", { name: "Approve & Apply" }),
        );
        expect(
          readState().agentActions.some(
            (action) => action.status === "approved",
          ),
        ).toBe(true);
      } else {
        fireEvent.click(screen.getByRole("button", { name: "Next step" }));
      }
      expect(readState().demoStep).toBe(index + 1);
    }
    expect(readState().evidence.length).toBeGreaterThan(
      initial.evidence.length,
    );
    expect(clipboard).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Replay" }));
    expect(readState().demoStep).toBe(0);
  });

  it("opens a real side-by-side career comparison and preserves official route links", () => {
    mount(<CareerExplorerPage />, createInitialState(false), "/explorer");
    fireEvent.click(
      screen.getByRole("button", {
        name: `Add ${pathways[0].name} to comparison`,
      }),
    );
    const compare = screen.getByRole("button", {
      name: /Compare pathways/i,
    }) as HTMLButtonElement;
    expect(compare.disabled).toBe(true);
    fireEvent.click(
      screen.getByRole("button", {
        name: `Add ${pathways[1].name} to comparison`,
      }),
    );
    fireEvent.click(compare);
    const dialog = screen.getByRole("dialog", {
      name: /Different paths. Your choice./i,
    });
    expect(
      within(dialog).getByRole("heading", { name: pathways[0].name }),
    ).toBeTruthy();
    expect(
      within(dialog).getByRole("heading", { name: pathways[1].name }),
    ).toBeTruthy();
    expect(
      within(dialog)
        .getAllByRole("link", { name: /Step into the simulator/i })[0]
        .getAttribute("href"),
    ).toContain("/simulator?pathway=");
    fireEvent.click(
      screen.getByRole("button", { name: /Close career comparison/i }),
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("locks MEC tentatively and routes to a reviewable plan proposal without silently applying it", () => {
    const initial = createInitialState(false);
    mount(
      <Routes>
        <Route path="/simulator" element={<FutureSimulatorPage />} />
        <Route path="/roadmap" element={<RoadmapPage />} />
      </Routes>,
      initial,
      "/simulator",
    );
    fireEvent.click(screen.getByRole("button", { name: "Consider MEC" }));
    fireEvent.click(
      screen.getByRole("button", { name: /Lock tentative direction/i }),
    );
    expect(readState().direction).toBe("MEC");
    expect(readState().plan).toEqual([]);
    expect(readState().agentActions.at(-1)?.status).toBe("pending");
    fireEvent.click(screen.getByRole("button", { name: "Approve & Apply" }));
    expect(readState().plan).toHaveLength(7);
    expect(readState().adaptations).toHaveLength(1);
  });

  it.each(microSimulations)(
    "plays $title with a choice-dependent follow-up and persists one normalized result",
    (simulation) => {
      mount(
        <MicroSimPlayer simulation={simulation} />,
        createInitialState(false),
        "/simulator",
      );
      const next = screen.getByRole("button", {
        name: /Next decision/i,
      }) as HTMLButtonElement;
      expect(next.disabled).toBe(true);
      const first = simulation.steps[0].choices.find(
        (choice) => choice.points === 3,
      )!;
      fireEvent.click(
        screen.getByRole("button", {
          name: new RegExp(first.label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
        }),
      );
      expect(screen.getByText(first.feedback)).toBeTruthy();
      fireEvent.click(next);
      expect(
        screen.getByRole("heading", {
          name: simulation.steps[1].promptByPreviousChoice?.[first.id],
        }),
      ).toBeTruthy();
      const second = simulation.steps[1].choices.find(
        (choice) => choice.points === 3,
      )!;
      fireEvent.click(
        screen.getByRole("button", {
          name: new RegExp(second.label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
        }),
      );
      fireEvent.change(screen.getByRole("textbox"), {
        target: {
          value: "I would run a bounded experiment and explain uncertainty.",
        },
      });
      fireEvent.click(screen.getByRole("button", { name: /Finish scenario/i }));
      expect(readState().simulations).toHaveLength(1);
      expect(readState().simulations[0].score).toBe(100);
      expect(readState().simulations[0].reflection).toContain(
        "bounded experiment",
      );
      expect(
        JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}").simulations,
      ).toHaveLength(1);
      expect(
        screen.queryByRole("button", { name: /Finish scenario/i }),
      ).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: /Play again/i }));
      expect(readState().simulations).toHaveLength(1);
      expect(
        (
          screen.getByRole("button", {
            name: /Next decision/i,
          }) as HTMLButtonElement
        ).disabled,
      ).toBe(true);
    },
  );

  it("pans the actual SVG with pointer movement and stops moving after release", () => {
    vi.stubGlobal("PointerEvent", MouseEvent);
    const view = mount(<SkillEvidenceGraph />);
    const graph = view.container.querySelector(
      ".evidence-graph-svg",
    ) as SVGSVGElement;
    graph.setPointerCapture = vi.fn();
    graph.hasPointerCapture = vi.fn().mockReturnValue(true);
    graph.releasePointerCapture = vi.fn();
    graph.getBoundingClientRect = vi
      .fn()
      .mockReturnValue({ left: 0, top: 0, width: 1000, height: 560 });
    const originalBox = graph.getAttribute("viewBox");
    fireEvent.pointerDown(graph, { clientX: 100, clientY: 100 });
    fireEvent.pointerMove(graph, { clientX: 180, clientY: 140 });
    const movedBox = graph.getAttribute("viewBox");
    expect(movedBox).not.toBe(originalBox);
    expect(movedBox).not.toContain("NaN");
    fireEvent.pointerUp(graph, { clientX: 180, clientY: 140 });
    fireEvent.pointerMove(graph, { clientX: 230, clientY: 180 });
    expect(graph.getAttribute("viewBox")).toBe(movedBox);
  });
});
