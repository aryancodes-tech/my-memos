import { describe, expect, it } from "vitest";
import { PRODUCT_TOUR_STEPS } from "@/lib/constants";
import {
  tourStepNeedsExpandedSidebar,
  tourStepNeedsPage,
  tourStepPrefersDashboard,
} from "@/onboarding/tourSteps";

describe("tour step placement", () => {
  it("includes export after voice and before the closing step", () => {
    const ids = PRODUCT_TOUR_STEPS.map((step) => step.id);
    expect(ids.indexOf("export")).toBe(ids.indexOf("add-voice") + 1);
    expect(ids.at(-1)).toBe("success");
  });

  it("keeps export in the sidebar instead of opening a page", () => {
    expect(tourStepNeedsPage("export")).toBe(false);
    expect(tourStepPrefersDashboard("export")).toBe(false);
    expect(tourStepNeedsExpandedSidebar("export")).toBe(true);
    expect(tourStepNeedsExpandedSidebar("export-notice")).toBe(true);
  });
});
