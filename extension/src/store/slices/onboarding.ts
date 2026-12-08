import type { StateCreator } from "zustand";
import * as db from "@/storage/db";
import {
  EXPORT_FEATURE_NOTICE_STATUS_SEEN,
  PRODUCT_TOUR_STATUS_DONE,
  PRODUCT_TOUR_STEPS,
  SETTINGS_KEYS,
} from "@/lib/constants";
import type { OnboardingSlice, StoreState } from "@/store/types";

/** Marks the export notice seen so a finished tour does not show it again. */
async function markExportNoticeSeen(): Promise<void> {
  await db.setSetting(SETTINGS_KEYS.exportFeatureNotice, EXPORT_FEATURE_NOTICE_STATUS_SEEN);
}

/** Product tour coachmark state + settings persistence. */
export const createOnboardingSlice: StateCreator<StoreState, [], [], OnboardingSlice> = (
  set,
  get,
) => ({
  tourHydrated: false,
  tourActive: false,
  tourStepIndex: 0,
  tourCompleted: false,
  exportNoticeActive: false,

  async hydrateTour() {
    const [tourStatus, noticeStatus] = await Promise.all([
      db.getSetting<string>(SETTINGS_KEYS.productTour),
      db.getSetting<string>(SETTINGS_KEYS.exportFeatureNotice),
    ]);
    const tourCompleted = tourStatus === PRODUCT_TOUR_STATUS_DONE;
    const exportNoticeSeen = noticeStatus === EXPORT_FEATURE_NOTICE_STATUS_SEEN;
    set({
      tourHydrated: true,
      tourCompleted,
      tourActive: !tourCompleted,
      tourStepIndex: 0,
      exportNoticeActive: tourCompleted && !exportNoticeSeen,
    });
  },

  startTour() {
    set({ tourActive: true, tourStepIndex: 0, exportNoticeActive: false });
  },

  async completeTour() {
    await Promise.all([
      db.setSetting(SETTINGS_KEYS.productTour, PRODUCT_TOUR_STATUS_DONE),
      markExportNoticeSeen(),
    ]);
    set({
      tourActive: false,
      tourCompleted: true,
      tourStepIndex: 0,
      exportNoticeActive: false,
    });
  },

  async skipTour() {
    await get().completeTour();
  },

  async dismissExportNotice() {
    await markExportNoticeSeen();
    set({ exportNoticeActive: false });
  },

  nextTourStep() {
    const { tourStepIndex } = get();
    const lastIndex = PRODUCT_TOUR_STEPS.length - 1;
    if (tourStepIndex >= lastIndex) {
      void get().completeTour();
      return;
    }
    set({ tourStepIndex: tourStepIndex + 1 });
  },

  prevTourStep() {
    set((s) => ({ tourStepIndex: Math.max(0, s.tourStepIndex - 1) }));
  },
});
