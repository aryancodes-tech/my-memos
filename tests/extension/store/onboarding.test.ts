import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  EXPORT_FEATURE_NOTICE_STATUS_SEEN,
  PRODUCT_TOUR_STATUS_DONE,
  SETTINGS_KEYS,
} from "@/lib/constants";
import * as db from "@/storage/db";
import { useStore } from "@/store/useStore";

vi.mock("@/storage/db", () => ({
  putPage: vi.fn(async () => undefined),
  setSetting: vi.fn(async () => undefined),
  getSetting: vi.fn(async () => undefined),
  listPages: vi.fn(async () => []),
  deletePage: vi.fn(async () => undefined),
}));

describe("onboarding slice", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useStore.setState({
      tourHydrated: false,
      tourActive: false,
      tourStepIndex: 0,
      tourCompleted: false,
      exportNoticeActive: false,
    });
  });

  it("starts the full tour for a new user", async () => {
    vi.mocked(db.getSetting).mockResolvedValue(undefined);
    await useStore.getState().hydrateTour();
    expect(useStore.getState().tourActive).toBe(true);
    expect(useStore.getState().exportNoticeActive).toBe(false);
  });

  it("spotlights export for an install that already finished the tour", async () => {
    vi.mocked(db.getSetting).mockImplementation(async (key: string) => {
      if (key === SETTINGS_KEYS.productTour) return PRODUCT_TOUR_STATUS_DONE;
      return undefined;
    });
    await useStore.getState().hydrateTour();
    expect(useStore.getState().tourCompleted).toBe(true);
    expect(useStore.getState().tourActive).toBe(false);
    expect(useStore.getState().exportNoticeActive).toBe(true);
  });

  it("stays quiet once the export notice has been seen", async () => {
    vi.mocked(db.getSetting).mockImplementation(async (key: string) => {
      if (key === SETTINGS_KEYS.productTour) return PRODUCT_TOUR_STATUS_DONE;
      if (key === SETTINGS_KEYS.exportFeatureNotice) return EXPORT_FEATURE_NOTICE_STATUS_SEEN;
      return undefined;
    });
    await useStore.getState().hydrateTour();
    expect(useStore.getState().tourActive).toBe(false);
    expect(useStore.getState().exportNoticeActive).toBe(false);
  });

  it("marks export as seen when the tour finishes so new users are not prompted twice", async () => {
    await useStore.getState().completeTour();
    expect(db.setSetting).toHaveBeenCalledWith(SETTINGS_KEYS.productTour, PRODUCT_TOUR_STATUS_DONE);
    expect(db.setSetting).toHaveBeenCalledWith(
      SETTINGS_KEYS.exportFeatureNotice,
      EXPORT_FEATURE_NOTICE_STATUS_SEEN,
    );
    expect(useStore.getState().exportNoticeActive).toBe(false);
    expect(useStore.getState().tourActive).toBe(false);
  });

  it("dismisses the export notice without replaying the tour", async () => {
    useStore.setState({ exportNoticeActive: true, tourCompleted: true });
    await useStore.getState().dismissExportNotice();
    expect(db.setSetting).toHaveBeenCalledWith(
      SETTINGS_KEYS.exportFeatureNotice,
      EXPORT_FEATURE_NOTICE_STATUS_SEEN,
    );
    expect(useStore.getState().exportNoticeActive).toBe(false);
    expect(useStore.getState().tourActive).toBe(false);
  });
});
