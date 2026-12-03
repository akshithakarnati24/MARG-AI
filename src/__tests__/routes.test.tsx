// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { MargApp } from "../App";
import { createInitialState } from "../data/ananyaDemoSeed";
import { STORAGE_KEY } from "../services/storage/localStorageAdapter";
import manifest from "../../public/manus-routes.json";

const routes = [
  "/",
  "/onboarding",
  "/dna",
  "/dashboard",
  "/explorer",
  "/simulator",
  "/roadmap",
  "/missions",
  "/skills",
  "/agent",
];

beforeEach(() => {
  localStorage.clear();
  HTMLElement.prototype.scrollIntoView = vi.fn();
  window.scrollTo = vi.fn();
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true, mode: "demo" }),
    }),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("advertises exactly the implemented ten core routes, with no empty secondary stubs", () => {
  expect(manifest.routes.map((route) => route.path).sort()).toEqual(
    [...routes].sort(),
  );
});

for (const seeded of [false, true]) {
  describe(
    seeded ? "seeded application routes" : "clean application routes",
    () => {
      it.each(routes)(
        "renders %s through the production router without a boundary failure",
        async (route) => {
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(createInitialState(seeded)),
          );
          render(
            <MemoryRouter initialEntries={[route]}>
              <MargApp />
            </MemoryRouter>,
          );
          const heading = await screen.findByRole("heading", { level: 1 });
          expect(heading.textContent?.trim().length).toBeGreaterThan(3);
          expect(
            screen.queryByRole("button", { name: "Reload workspace" }),
          ).toBeNull();
          expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull();
        },
      );
    },
  );
}
