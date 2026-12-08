/// <reference types="vite/client" />

/**
 * Single source of truth for product constants across landing + extension.
 *
 * Import via `@shared/constants` or the package re-exports:
 * - Landing: `@/lib/constants` → re-exports this module
 * - Extension: `@/lib/constants` → re-exports this module
 *
 * Do not hardcode user-facing strings or tunables in components - add them here.
 */

import type { BuiltInThemeName, CustomThemeColors } from "./themeTypes";

// ---------------------------------------------------------------------------
// Product identity
// ---------------------------------------------------------------------------

/** Display name of the product shown across landing, extension, and manifest. */
export const PRODUCT_NAME = "MyMemos";

/** IndexedDB database name for persisted pages and settings. */
export const DB_NAME = "mymemos";

// ---------------------------------------------------------------------------
// Landing / marketing
// ---------------------------------------------------------------------------

/** Nav tagline under the product name on the landing page. */
export const LANDING_NAV_TAGLINE = "Replaces your New Tab for quick notes";

/** Badge above the landing hero headline. */
export const LANDING_HERO_BADGE = "Browser extension · Replaces your New Tab";

/** Landing hero headline line one. */
export const LANDING_HERO_TITLE_LINE_ONE = "Your notes,";

/** Landing hero headline line two. */
export const LANDING_HERO_TITLE_LINE_TWO = "on every new tab.";

/** Landing hero subtitle emphasizing instant capture on tab open. */
export const LANDING_HERO_SUBTITLE =
  "MyMemos turns every new browser tab into your notes workspace. Open a tab, start writing - no app to launch, no account, no sync servers.";

/** Highlight pills shown below the landing hero subtitle. */
export const LANDING_HERO_PILLS = [
  "Replaces New Tab",
  "Instant capture",
  "Local-first",
  "Offline-only",
  "⌘ K search",
] as const;

/** Eyebrow label for the landing features section. */
export const LANDING_FEATURES_EYEBROW = "Why MyMemos";

/** Heading for the landing features section. */
export const LANDING_FEATURES_TITLE = "Not another notes app - your browser's new tab";

/** Description for the landing features section. */
export const LANDING_FEATURES_DESC =
  "Most note apps sit in a separate tab you forget to open. MyMemos is where your browser already takes you - ready to capture the moment you hit ⌘ T.";

/** Caption shown below the launch video at peak scroll. */
export const LANDING_LAUNCH_VIDEO_CAPTION = "Your new tab, in action";

/** Eyebrow label for the landing screenshot showcase. */
export const LANDING_SHOWCASE_EYEBROW = "Screenshots";

/** Heading for the landing screenshot showcase. */
export const LANDING_SHOWCASE_TITLE = "A closer look at the workspace";

/** Description for the landing screenshot showcase. */
export const LANDING_SHOWCASE_DESC =
  "Real screens from the extension - dashboard, nested pages, the block editor, attachments, and the first-run tour.";

/** Accessible label for the showcase carousel region. */
export const LANDING_SHOWCASE_REGION_LABEL = "Product screenshots";

/** Label for the previous-screenshot control. */
export const LANDING_SHOWCASE_PREV_LABEL = "Previous screenshot";

/** Label for the next-screenshot control. */
export const LANDING_SHOWCASE_NEXT_LABEL = "Next screenshot";

/** Prefix for per-slide jump controls, completed with the slide number. */
export const LANDING_SHOWCASE_JUMP_LABEL_PREFIX = "Show screenshot";

/** Accessible label for opening a screenshot in the zoom lightbox. */
export const LANDING_SHOWCASE_ZOOM_LABEL = "Zoom screenshot";

/** Accessible label for closing the screenshot zoom lightbox. */
export const LANDING_SHOWCASE_ZOOM_CLOSE_LABEL = "Close screenshot";

/** Accessible label for the screenshot zoom dialog. */
export const LANDING_SHOWCASE_ZOOM_DIALOG_LABEL = "Screenshot preview";

/** Dismiss hint shown under the zoomed screenshot (no visible close button). */
export const LANDING_SHOWCASE_ZOOM_HINT = "Click outside or press Esc to close";

/**
 * Quiet period after the last carousel scroll event before the active slide is
 * re-read, in milliseconds. Filters out offsets mid smooth-scroll.
 */
export const LANDING_SHOWCASE_SCROLL_SETTLE_MS = 120;

/** Intrinsic width of showcase screenshots, in pixels. */
export const LANDING_SHOWCASE_IMAGE_WIDTH = 1280;

/** Intrinsic height of showcase screenshots, in pixels. */
export const LANDING_SHOWCASE_IMAGE_HEIGHT = 800;

/**
 * Slides for the landing screenshot carousel, in display order.
 * `src` paths are served from `public/screenshots/`.
 */
export const LANDING_SHOWCASE_SLIDES: {
  src: string;
  alt: string;
  title: string;
  caption: string;
}[] = [
  {
    src: "/screenshots/dashboard.webp",
    alt: "MyMemos dashboard on a new tab with quick create actions and recent pages",
    title: "Dashboard on every new tab",
    caption: "Quick create, recent pages, and ⌘K search the moment a tab opens.",
  },
  {
    src: "/screenshots/workspace-editor.webp",
    alt: "Nested folders in the MyMemos sidebar beside a page with task list and voice note",
    title: "Nested workspace, block editor",
    caption: "Folders, favorites, and recent pages next to headings, task lists, and voice notes.",
  },
  {
    src: "/screenshots/image-attachments.webp",
    alt: "Image block in MyMemos with caption and controls for align, replace, and copy",
    title: "Images with captions",
    caption: "Align, caption, replace, or copy an image - files stay on your device.",
  },
  {
    src: "/screenshots/guided-tour.webp",
    alt: "MyMemos product tour coachmark pointing at the toolbar image button",
    title: "Guided first run",
    caption: "A short tour points out pages, the slash menu, images, voice recording, and export.",
  },
  {
    src: "/screenshots/feature-overview.webp",
    alt: "Annotated overview of the MyMemos editor, voice memos, themes, and privacy",
    title: "Everything at a glance",
    caption: "Editor, voice memos, themes, and on-device storage in one workspace.",
  },
];

/** Meta description for the landing page. */
export const LANDING_META_DESCRIPTION =
  "MyMemos replaces your browser New Tab with a local-first notes workspace - capture ideas instantly on every ⌘T, no account required.";

/** `<title>` and Open Graph title for the landing homepage. */
export const LANDING_PAGE_TITLE = `${PRODUCT_NAME} - Your notes, on every new tab.`;

/**
 * Canonical site origin without a trailing slash.
 * Set `VITE_SITE_URL` at build/deploy time (e.g. `https://www.mymemos.in`).
 * Prefer one canonical host (usually `www` + HTTPS). Apex/HTTP should 301 there.
 * Safe when `import.meta.env` is absent (e.g. Node loading Vite config via manifest).
 */
export const SITE_ORIGIN = (
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    typeof import.meta.env.VITE_SITE_URL === "string" &&
    import.meta.env.VITE_SITE_URL) ||
  ""
).replace(/\/$/, "");

/** Open Graph / Twitter card image path (served from `public/`). */
export const SITE_OG_IMAGE_PATH = "/thumbnail.jpg";

/** Mobile browser chrome color for the landing site. */
export const SITE_THEME_COLOR = "#ffffff";

/** Paths excluded from search indexing via `robots.txt`. */
export const SEO_ROBOTS_DISALLOW_PATHS = ["/demo/", "/uninstall", "/install"] as const;

/**
 * Absolute URL Chrome opens after the extension is uninstalled.
 * Keep aligned with production `VITE_SITE_URL` + {@link UNINSTALL_PATH}.
 */
export const EXTENSION_UNINSTALL_PAGE_URL = "https://www.mymemos.in/uninstall";

/** Landing path that hops to the uninstall feedback Google Form. */
export const UNINSTALL_PATH = "/uninstall";

/**
 * Google Form URL for uninstall feedback.
 * Paste the live “Send” link (`…/viewform`) after you create the form.
 * When empty, `/uninstall` shows a short fallback page instead of redirecting.
 */
export const UNINSTALL_FEEDBACK_FORM_URL = "https://forms.gle/f7nunsDHyiSdpHbVA";

/** `<title>` for the uninstall fallback page (before form redirect). */
export const UNINSTALL_PAGE_TITLE = `Sorry to see you go - ${PRODUCT_NAME}`;

/** Visible heading on the uninstall fallback page / Google Form title. */
export const UNINSTALL_PAGE_HEADING = "Sorry to see you go";

/**
 * Lead copy for the uninstall Google Form description and fallback page.
 * Mentions local data loss because uninstall has already cleared extension storage.
 */
export const UNINSTALL_PAGE_LEAD =
  "May we know what went wrong? Your notes lived only on this device and were removed with the extension. Optional feedback helps us improve MyMemos.";

/** Label for the optional email field on the uninstall feedback form. */
export const UNINSTALL_FEEDBACK_EMAIL_LABEL = "Email (optional)";

/** Label for the multi-select reasons field on the uninstall feedback form. */
export const UNINSTALL_FEEDBACK_REASONS_LABEL = "What went wrong? (select all that apply)";

/** Label for free-text follow-up on the uninstall feedback form. */
export const UNINSTALL_FEEDBACK_DETAILS_LABEL = "Anything else you'd like to share? (optional)";

/** CTA on the uninstall fallback page when the Google Form URL is configured. */
export const UNINSTALL_FEEDBACK_CONTINUE_LABEL = "Share feedback";

/** CTA on the uninstall fallback page when the Google Form URL is not yet set. */
export const UNINSTALL_FEEDBACK_HOME_LABEL = "Back to MyMemos";

/**
 * Checkbox options for the uninstall Google Form.
 * Create the form with these exact labels (multi-select).
 */
export const UNINSTALL_FEEDBACK_REASONS = [
  "Missing features I need",
  "Bugs, crashes, or something felt broken",
  "Too slow or felt heavy",
  "Hard to install or set up",
  "New Tab didn't feel replaced the way I expected",
  "Prefer another notes or New Tab extension",
  "I wanted cloud sync or multi-device access",
  "Privacy or security concerns",
  "UI or design wasn't for me",
  "I don't open New Tab often enough to use it",
  "Conflicted with another extension or workflow",
  "Just trying it out / installed by accident",
  "Other",
] as const;

/** Google Chrome mark used in install CTAs (served from `public/`). */
export const CHROME_MARK_ICON_PATH = "/chrome.svg";

/** Chrome Web Store listing for the published MyMemos extension. */
export const CHROME_WEB_STORE_URL =
  "https://chromewebstore.google.com/detail/mymemos/hdcanofeenpjkbbfpgcalbobeolbffbi";

/**
 * Absolute install hop URL (analytics-friendly redirect to the Chrome Web Store).
 * Keep aligned with production `VITE_SITE_URL` + {@link INSTALL_PATH}.
 */
export const EXTENSION_INSTALL_PAGE_URL = "https://www.mymemos.in/install";

/** Landing path that hops to the Chrome Web Store listing. */
export const INSTALL_PATH = "/install";

/**
 * Vercel Analytics custom event when `/install` hops to the Chrome Web Store.
 * Pageviews also record for `/install` once the hop page renders.
 */
export const ANALYTICS_EVENT_INSTALL_HOP = "install_hop";

/**
 * Vercel Analytics custom event when `/uninstall` hops to the feedback form.
 * Pageviews also record for `/uninstall` once the hop page renders.
 */
export const ANALYTICS_EVENT_UNINSTALL_HOP = "uninstall_hop";

/**
 * Max wait for the analytics beacon before redirecting an install/uninstall hop.
 * Keeps the hop snappy if the script is slow or blocked.
 */
export const ANALYTICS_HOP_REDIRECT_TIMEOUT_MS = 400;

/** `<title>` for the install hop fallback page. */
export const INSTALL_PAGE_TITLE = `Install ${PRODUCT_NAME} - Chrome Web Store`;

/** Visible heading on the install hop fallback page. */
export const INSTALL_PAGE_HEADING = `Install ${PRODUCT_NAME}`;

/** Lead copy on the install hop fallback page. */
export const INSTALL_PAGE_LEAD =
  "Add MyMemos from the Chrome Web Store. Every new tab becomes your private notes workspace.";

/** Hero / install primary CTA label on the Chrome Web Store button. */
export const LANDING_INSTALL_CTA = "Add to Chrome";

/** Supporting line under the install CTA label. */
export const LANDING_INSTALL_CTA_SUFFIX = "Free · No account needed";

/** Get-started section primary CTA lead (same Chrome Web Store hop). */
export const LANDING_GET_STARTED_INSTALL_CTA = LANDING_INSTALL_CTA;

/** Eyebrow for the local / sideload setup section. */
export const LANDING_GET_STARTED_EYEBROW = "Local setup";

/** Heading for the local / sideload setup section. */
export const LANDING_GET_STARTED_TITLE = "Up and running in five steps";

/** Intro copy for the local / sideload setup section. */
export const LANDING_GET_STARTED_DESC =
  "Prefer the Chrome Web Store for everyday use. These steps are for loading MyMemos from source on your machine (contributors and sideloading).";

/** Ordered steps for local / unpacked extension setup on the landing page. */
export const LANDING_LOCAL_SETUP_STEPS = [
  {
    title: "Get the source",
    body: "Clone the GitHub repo (or download the source ZIP from the repository page).",
  },
  {
    title: "Install and build",
    body: "From the project root run npm install, npm install --prefix extension, then npm run package:extension to produce the extension ZIP.",
  },
  {
    title: "Unzip the package",
    body: "Extract public/mymemos-extension.zip (or use extension/dist/ after npm run dev) into a folder on your machine.",
  },
  {
    title: "Load unpacked",
    body: "Open chrome://extensions, turn on Developer mode, click Load unpacked, and select that folder.",
  },
  {
    title: "Open a new tab",
    body: `${PRODUCT_NAME} replaces your New Tab - start writing immediately.`,
  },
] as const;

/** DOM id for the landing FAQ section. */
export const LANDING_FAQ_SECTION_ID = "faq";

/** Eyebrow label for the landing FAQ section. */
export const LANDING_FAQ_EYEBROW = "FAQ";

/** Heading for the landing FAQ section. */
export const LANDING_FAQ_TITLE = "Common questions about MyMemos";

/** Description for the landing FAQ section. */
export const LANDING_FAQ_DESC =
  "Quick answers for anyone comparing local-first New Tab notes apps.";

/** Hero secondary CTA label linking to `/demo/`. */
export const LANDING_HERO_DEMO_CTA = "Try before you install";

/** Get-started secondary CTA label linking to `/demo/`. */
export const LANDING_GET_STARTED_DEMO_CTA = "Try before you install";

/** `data-tour-target` for the landing hero demo CTA coachmark. */
export const LANDING_DEMO_TOUR_TARGET = "landing-demo-cta";

/** localStorage key - set when the landing demo coachmark is dismissed. */
export const LANDING_DEMO_TOUR_STORAGE_KEY = "mymemos-landing-demo-tour";

/** Landing one-step demo coachmark title. */
export const LANDING_DEMO_TOUR_TITLE = "Try the live demo";

/** Landing one-step demo coachmark body. */
export const LANDING_DEMO_TOUR_BODY =
  "Click Try before you install to open the same MyMemos UI in your browser - no installation required.";

/** Skip / dismiss label for the landing demo coachmark. */
export const LANDING_DEMO_TOUR_SKIP_LABEL = "Skip";

/** Confirm label for the landing demo coachmark. */
export const LANDING_DEMO_TOUR_DONE_LABEL = "Got it";

/** Padding around the landing demo CTA spotlight, in pixels. */
export const LANDING_DEMO_TOUR_SPOTLIGHT_PADDING_PX = 8;

/** Z-index for the landing demo coachmark overlay. */
export const LANDING_DEMO_TOUR_Z_INDEX = 80;

/**
 * Scroll distance (px) after which the landing demo coachmark dismisses.
 * Ignores tiny jitter so the tip does not vanish immediately.
 */
export const LANDING_DEMO_TOUR_SCROLL_DISMISS_PX = 48;

/**
 * Min viewport width (px) for the landing demo leave-intent coachmark.
 * Phone layouts skip the back-button nudge; tablet/desktop use it.
 */
export const LANDING_DEMO_TOUR_EXIT_MIN_WIDTH_PX = 768;

/** History state flag used to intercept browser back on the landing page. */
export const LANDING_DEMO_TOUR_HISTORY_GUARD_KEY = "mymemosLandingTourGuard";

/** DOM id for the landing get-started install section. */
export const LANDING_GET_STARTED_SECTION_ID = "get-started";

/** Nav link label pointing to the local setup steps section. */
export const LANDING_NAV_INSTALL_LINK_LABEL = "Local setup";

/** Top padding for the landing hero shell below the fixed nav, in rem. */
export const LANDING_HERO_SHELL_PADDING_TOP_REM = 6.75;

/** Public GitHub repository URL for the project. */
export const GITHUB_REPO_URL = "https://github.com/aryancodes-tech/my-memos";

/** URL path for the live browser demo of the MyMemos UI. */
export const DEMO_PATH = "/demo/";

/** URL path for the privacy policy page. */
export const PRIVACY_POLICY_PATH = "/privacy";

/** Footer link label for the privacy policy. */
export const LANDING_FOOTER_PRIVACY_LABEL = "Privacy Policy";

/** Personal site credited in the landing footer author link. */
export const AUTHOR_SITE_URL = "https://www.aryancodes.tech/";

/** X (Twitter) profile used as the public contact channel. */
export const CONTACT_X_PROFILE_URL = "https://x.com/aryancodes_tech";

/** Issue tracker for bug reports and feature requests. */
export const GITHUB_ISSUES_URL = `${GITHUB_REPO_URL}/issues`;

/** Contributor guide on GitHub. */
export const GITHUB_CONTRIBUTING_URL = `${GITHUB_REPO_URL}/blob/main/CONTRIBUTING.md`;

/** Security policy on GitHub. */
export const GITHUB_SECURITY_URL = `${GITHUB_REPO_URL}/blob/main/SECURITY.md`;

/** MIT license text on GitHub. */
export const GITHUB_LICENSE_URL = `${GITHUB_REPO_URL}/blob/main/LICENSE`;

/** Release changelog on GitHub. */
export const GITHUB_CHANGELOG_URL = `${GITHUB_REPO_URL}/blob/main/CHANGELOG.md`;

/** Short product description in the footer brand column. */
export const LANDING_FOOTER_DESCRIPTION =
  "Local-first notes on every new tab. Open a tab and start writing - no account, no cloud.";

/** Credit line text before the heart glyph. */
export const LANDING_FOOTER_BUILT_BY_PREFIX = "Built with";

/** Credit line text between the heart glyph and the author name. */
export const LANDING_FOOTER_BUILT_BY_CONNECTOR = "by";

/** Decorative heart glyph in the footer credit line. */
export const LANDING_FOOTER_HEART_GLYPH = "♥";

/** Author name credited in the footer. */
export const LANDING_FOOTER_AUTHOR_NAME = "Aryan";

/** Rights notice appended after the footer copyright year. */
export const LANDING_FOOTER_RIGHTS_NOTICE = "All rights reserved.";

/** Accessible label for the footer navigation landmark. */
export const LANDING_FOOTER_NAV_LABEL = "Footer";

/**
 * Link columns rendered in the landing footer.
 * `external: true` opens the destination in a new tab.
 */
export const LANDING_FOOTER_LINK_GROUPS: {
  title: string;
  links: { label: string; href: string; external?: boolean }[];
}[] = [
  {
    title: "Product",
    links: [
      { label: "Live demo", href: DEMO_PATH },
      { label: "Local setup", href: `/#${LANDING_GET_STARTED_SECTION_ID}` },
      { label: "FAQ", href: `/#${LANDING_FAQ_SECTION_ID}` },
    ],
  },
  {
    title: "Project",
    links: [
      { label: "GitHub", href: GITHUB_REPO_URL, external: true },
      { label: "Report an issue", href: GITHUB_ISSUES_URL, external: true },
      { label: "Contribute", href: GITHUB_CONTRIBUTING_URL, external: true },
      { label: "Changelog", href: GITHUB_CHANGELOG_URL, external: true },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: LANDING_FOOTER_PRIVACY_LABEL, href: PRIVACY_POLICY_PATH },
      { label: "Security", href: GITHUB_SECURITY_URL, external: true },
      { label: "License", href: GITHUB_LICENSE_URL, external: true },
      { label: "Contact", href: CONTACT_X_PROFILE_URL, external: true },
    ],
  },
];

/** Visible H1 on the privacy policy page. */
export const PRIVACY_PAGE_HEADING = "Privacy Policy";

/** `<title>` for the privacy policy page. */
export const PRIVACY_PAGE_TITLE = `${PRIVACY_PAGE_HEADING} - ${PRODUCT_NAME}`;

/** Meta description for the privacy policy page. */
export const PRIVACY_META_DESCRIPTION =
  "How MyMemos handles data: notes and attachments stay on your device. No account required. Details for the browser extension and marketing site.";

/** Display date for the privacy policy “Last updated” line. */
export const PRIVACY_POLICY_LAST_UPDATED = "July 28, 2026";

/** Filename served by the landing page download button. */
export const EXTENSION_ZIP_FILENAME = "mymemos-extension.zip";

/**
 * Launch scroll demo media (animated GIF - lighter first paint than the reel MP4).
 * Served from landing `public/videos/`.
 */
export const LANDING_LAUNCH_VIDEO_SRC = "/videos/mymemos-reel.gif";

/**
 * Poster for MP4 launch media. Empty when the launch source is a GIF (`<img>`).
 */
export const LANDING_LAUNCH_VIDEO_POSTER = "";

/** Scroll progress (0–1) before deferred MP4 download begins (GIFs load immediately). */
export const LANDING_LAUNCH_VIDEO_LOAD_SCROLL_PROGRESS = 0.01;

/** Base public path for per-feature demo clips in the landing bento grid. */
export const LANDING_FEATURE_CLIP_BASE = "/videos/features";

/** When false, bento tiles use CSS mockups only and skip loading feature clip videos. */
export const LANDING_FEATURE_CLIPS_ENABLED = false;

/** Path to the site favicon served from the public directory. */
export const SITE_FAVICON_PATH = "/favicon.svg";

/** MIME type for the site favicon. */
export const SITE_FAVICON_TYPE = "image/svg+xml";

/** Path to the Apple touch icon served from the public directory. */
export const SITE_APPLE_TOUCH_ICON_PATH = "/apple-touch-icon.png";

/** Scroll runway height multiplier (viewport heights) for the launch video section. */
export const LANDING_VIDEO_SCROLL_RUNWAY_VH = 1.55;

/** Negative viewport overlap pulling the features section under the shrinking video. */
export const LANDING_MAIN_OVERLAP_VH = 44;

/** Scroll progress where the launch video finishes expanding to fullscreen. */
export const LANDING_VIDEO_EXPAND_END = 0.24;

/** Extra scroll progress spent at fullscreen before the video shrinks (scroll friction). */
export const LANDING_VIDEO_HOLD_SCROLL_RATIO = 0.36;

/** Scroll progress where the fullscreen hold ends and the video begins shrinking. */
export const LANDING_VIDEO_HOLD_END = LANDING_VIDEO_EXPAND_END + LANDING_VIDEO_HOLD_SCROLL_RATIO;

/** Initial width of the launch video frame as a percentage of the viewport (60–70% range). */
export const LANDING_LAUNCH_VIDEO_INITIAL_WIDTH_PERCENT = 65;

/** Full width of the launch video frame at peak expansion, as a percentage of the viewport. */
export const LANDING_LAUNCH_VIDEO_FULL_WIDTH_PERCENT = 100;

/** Initial top offset of the launch video frame as a percentage of the viewport. */
export const LANDING_LAUNCH_VIDEO_INITIAL_TOP_PERCENT = 60;

/** Initial height of the launch video frame as a percentage of the viewport. */
export const LANDING_LAUNCH_VIDEO_INITIAL_HEIGHT_PERCENT = 40;

/** Fixed height of the faux browser chrome rendered above the launch video. */
export const LANDING_LAUNCH_VIDEO_CHROME_HEIGHT_PX = 36;

/** Label shown in the faux browser chrome above the launch video. */
export const LANDING_LAUNCH_VIDEO_CHROME_LABEL = "My-Memos - New Tab";

/** Fixed height of the caption strip rendered below the launch video at peak scroll. */
export const LANDING_LAUNCH_VIDEO_CAPTION_HEIGHT_PX = 44;

/** Viewport width below which the landing launch video scroll section is hidden. */
export const LANDING_LAUNCH_VIDEO_HIDE_MAX_WIDTH_PX = 768;

// ---------------------------------------------------------------------------
// Extension workspace / sidebar
// ---------------------------------------------------------------------------

/** Sidebar label for the user-managed pages and directories section. */
export const WORKSPACE_SECTION = "Pages";

/** `dataTransfer` type used when dragging workspace pages and folders in the sidebar. */
export const WORKSPACE_DRAG_MIME = "application/x-mymemos-page-id";

/** Sidebar width in pixels. */
export const SIDEBAR_WIDTH_PX = 272;

/** Minimum width of sidebar row context menus. */
export const SIDEBAR_MENU_MIN_WIDTH_PX = 204;

/** Horizontal indent per tree depth level in the sidebar. */
export const SIDEBAR_INDENT_PX = 16;

/** Label shown beside Search for the global search shortcut. */
export const SEARCH_SHORTCUT_LABEL = "⌘ K";

/** Maximum number of pages kept in the Recent sidebar group. */
export const RECENT_PAGE_LIMIT = 8;

/** Number of recent pages shown before the sidebar expands. */
export const SIDEBAR_RECENT_VISIBLE_LIMIT = 3;

/** Label for expanding the Recent sidebar list. */
export const SIDEBAR_RECENT_SHOW_MORE_LABEL = "Show more";

/** Label for collapsing the Recent sidebar list. */
export const SIDEBAR_RECENT_SHOW_LESS_LABEL = "Show less";

/** Tooltip / title: expand the collapsed sidebar rail. */
export const SIDEBAR_EXPAND_LABEL = "Expand sidebar";

/** Tooltip / title: collapse the sidebar. */
export const SIDEBAR_COLLAPSE_LABEL = "Collapse sidebar";

/** Aria label for the sidebar product name (navigates home). */
export const SIDEBAR_BRAND_HOME_ARIA_LABEL = `${PRODUCT_NAME} home`;

/** Base-relative asset path for the sidebar brand icon. */
export const SIDEBAR_BRAND_ICON_PATH = "icons/icon-128.png";

/** Tooltip / title: open the dashboard view. */
export const SIDEBAR_DASHBOARD_LABEL = "Dashboard";

/** Aria label for the add page/folder control. */
export const SIDEBAR_ADD_NEW_ARIA_LABEL = "Add new page or folder";

/** Menu label to create a new folder. */
export const SIDEBAR_NEW_FOLDER_LABEL = "New folder";

/** Tooltip for expanding or collapsing a folder row. */
export const SIDEBAR_FOLDER_TOGGLE_EXPAND = "Expand";

/** Tooltip for collapsing a folder row. */
export const SIDEBAR_FOLDER_TOGGLE_COLLAPSE = "Collapse";

/** Tooltip for adding a page inside a folder. */
export const SIDEBAR_ADD_INSIDE_LABEL = "Add inside";

/** Context menu: add page to favorites. */
export const SIDEBAR_ADD_TO_FAVORITES_LABEL = "Add to favorites";

/** Context menu: remove page from favorites. */
export const SIDEBAR_REMOVE_FROM_FAVORITES_LABEL = "Remove from favorites";

/** Title for the privacy reassurance card at the bottom of the sidebar. */
export const SIDEBAR_TRUST_TITLE = "All notes are local";

/** Supporting copy for the sidebar privacy reassurance card. */
export const SIDEBAR_TRUST_BODY = "Stored only in your browser.";

/** Maximum content width for page and dashboard views in pixels. */
export const CONTENT_MAX_WIDTH_PX = 900;

/** Default title for a new page. */
export const DEFAULT_PAGE_TITLE = "Untitled";

/** Default title for a new folder. */
export const DEFAULT_FOLDER_TITLE = "Untitled folder";

/** Milliseconds to debounce editor and title persistence. */
export const EDITOR_SAVE_DEBOUNCE_MS = 250;

/** Target vertical viewport position (0-1) for smooth cursor reveal after block inserts. */
export const EDITOR_SELECTION_REVEAL_VIEWPORT_RATIO = 0.35;

/** chrome.storage keys for lightweight settings. */
export const SETTINGS_KEYS = {
  theme: "theme",
  lastView: "lastView",
  /** `"done"` after tour skip/complete; unset means auto-start on next ready. */
  productTour: "productTour",
  /**
   * `"seen"` after the export coachmark is dismissed, or after a tour that already
   * includes the export step. Unset on older installs that finished the tour before export.
   */
  exportFeatureNotice: "exportFeatureNotice",
  /** Web demo: set after seeding the sample workspace page. */
  demoWorkspaceSeeded: "demoWorkspaceSeeded",
  /** Web demo: numeric seed content version (see `DEMO_WORKSPACE_SEED_VERSION`). */
  demoWorkspaceSeedVersion: "demoWorkspaceSeedVersion",
} as const;

/** Persisted value when the product tour is skipped or finished. */
export const PRODUCT_TOUR_STATUS_DONE = "done";

/** Persisted value after the one-time export notice has been dismissed. */
export const EXPORT_FEATURE_NOTICE_STATUS_SEEN = "seen";

/** Header control label to replay the product tour. */
export const PRODUCT_TOUR_REPLAY_LABEL = "Tour";

/** Aria label for the header tour replay button. */
export const PRODUCT_TOUR_REPLAY_ARIA_LABEL = "Take the product tour";

/** Title of the sample page seeded into a fresh empty workspace. */
export const DEMO_SEED_PAGE_TITLE = "Welcome to MyMemos";

/** Filename of the sample voice note seeded into the web demo workspace. */
export const DEMO_SEED_VOICE_FILE_NAME = "my-memos-demo-voice.mp3";

/**
 * Site-root path for the demo voice sample (landing `public/`).
 * Also available under the demo base via `extension/public/` symlink.
 */
export const DEMO_SEED_VOICE_PUBLIC_PATH = `/${DEMO_SEED_VOICE_FILE_NAME}`;

/** Display title for the seeded demo voice note block. */
export const DEMO_SEED_VOICE_TITLE = "Sample voice note";

/** Filename of the sample image seeded into the web demo workspace. */
export const DEMO_SEED_IMAGE_FILE_NAME = "my-memos-demo-landing-page.png";

/**
 * Site-root path for the demo image sample (landing `public/`).
 * Also available under the demo base via `extension/public/` symlink.
 */
export const DEMO_SEED_IMAGE_PUBLIC_PATH = `/${DEMO_SEED_IMAGE_FILE_NAME}`;

/** Alt text for the seeded demo image block. */
export const DEMO_SEED_IMAGE_ALT = "MyMemos landing page preview";

/** Caption for the seeded demo image block. */
export const DEMO_SEED_IMAGE_CAPTION =
  "A polished capture can include screenshots, visual references, and voice notes in one place.";

/** Bump when the empty-demo seed content changes (forces reseed on empty workspaces). */
export const DEMO_WORKSPACE_SEED_VERSION = 5;

/** Horizontal padding for page content in pixels. */
export const PAGE_CONTENT_PADDING_X_PX = 96;

/** Top padding for page content in pixels. */
export const PAGE_CONTENT_PADDING_TOP_PX = 48;

/** Setting key for persisted collapsed directory ids in chrome.storage. */
export const COLLAPSED_DIRS_SETTING = "collapsedDirs";

/** Search palette input placeholder. */
export const SEARCH_PALETTE_PLACEHOLDER = "Search pages and content…";

/** Delete confirm dialog title for a folder. */
export const DELETE_FOLDER_TITLE = "Delete this folder?";

/** Delete confirm dialog title for a page. */
export const DELETE_PAGE_TITLE = "Delete this page?";

/** Aria label for closing a confirm dialog. */
export const DIALOG_CLOSE_ARIA_LABEL = "Close";

/** Attachment delete dialog title. */
export const ATTACHMENT_DELETE_TITLE = "Delete attachment?";

/** Attachment delete dialog body copy. */
export const ATTACHMENT_DELETE_BODY =
  "This will permanently remove the attachment file and delete the block from your note. Your note text will not be affected.";

/** Attachment delete dialog cancel / keep action. */
export const ATTACHMENT_DELETE_KEEP_LABEL = "Keep attachment";

/** Attachment delete dialog confirm action. */
export const ATTACHMENT_DELETE_CONFIRM_LABEL = "Delete permanently";

// ---------------------------------------------------------------------------
// Themes
// ---------------------------------------------------------------------------

/** Theme options shown in the appearance dropdown. */
export const BUILT_IN_THEME_OPTIONS: { id: BuiltInThemeName; label: string }[] = [
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
  { id: "midnight", label: "Midnight" },
  { id: "dracula", label: "Dracula" },
  { id: "solarized", label: "Solarized" },
  { id: "forest", label: "Forest" },
  { id: "ocean", label: "Ocean" },
];

/** Swatch colors for built-in themes in the theme picker preview. */
export const BUILT_IN_THEME_SWATCHES: Record<BuiltInThemeName, CustomThemeColors> = {
  light: { bg: "#ffffff", text: "#1f1f1e", accent: "#1f1f1e" },
  dark: { bg: "#191919", text: "#e8e8e8", accent: "#e8e8e8" },
  midnight: { bg: "#0b0d12", text: "#e6e9ef", accent: "#e6e9ef" },
  dracula: { bg: "#282a36", text: "#f8f8f2", accent: "#f8f8f2" },
  solarized: { bg: "#fdf6e3", text: "#073642", accent: "#073642" },
  forest: { bg: "#0f1a14", text: "#e3f0e6", accent: "#e3f0e6" },
  ocean: { bg: "#0d1b2a", text: "#e6f0fa", accent: "#e6f0fa" },
};

/** chrome.storage key for user-created themes. */
export const CUSTOM_THEMES_SETTING = "customThemes";

/** Prefix applied to custom theme ids in `ThemeName`. */
export const CUSTOM_THEME_ID_PREFIX = "custom-";

/** Default colors pre-filled in the add-theme dialog. */
export const CUSTOM_THEME_DEFAULT_COLORS: CustomThemeColors = {
  bg: "#ffffff",
  text: "#1f1f1e",
  accent: "#1f1f1e",
};

/** Fallback theme when the active custom theme is removed. */
export const DEFAULT_THEME: BuiltInThemeName = "light";

/** Minimum width of the theme picker panel in pixels. */
export const THEME_MENU_MIN_WIDTH_PX = 248;

// ---------------------------------------------------------------------------
// Editor
// ---------------------------------------------------------------------------

/** Section label for the slash-command block picker in the editor. */
export const SLASH_MENU_SECTION = "Basic blocks";

/** Placeholder shown in the slash-command search field. */
export const SLASH_MENU_PLACEHOLDER = "Type to search";

/** Character inserted when Tab is pressed with selected text in the editor. */
export const EDITOR_TAB_INSERT = "\t";

/** Default URL placeholder shown in the link dialog input. */
export const EDITOR_LINK_PLACEHOLDER = "https://";

/** Preset text colors for the editor formatting toolbar. */
export const EDITOR_TEXT_COLORS: { id: string; label: string; value: string }[] = [
  { id: "default", label: "Default", value: "" },
  { id: "gray", label: "Gray", value: "#6b6b6b" },
  { id: "red", label: "Red", value: "#c0392b" },
  { id: "orange", label: "Orange", value: "#d35400" },
  { id: "yellow", label: "Yellow", value: "#b7950b" },
  { id: "green", label: "Green", value: "#1e8449" },
  { id: "charcoal", label: "Charcoal", value: "#4a4a4a" },
  { id: "purple", label: "Purple", value: "#7d3c98" },
];

/** Label for the custom color picker row in toolbar color menus. */
export const EDITOR_CUSTOM_COLOR_LABEL = "Custom color";

/** Default hex value shown in the text custom color picker. */
export const EDITOR_TEXT_CUSTOM_DEFAULT = "#6b6b6b";

/** Default hex value shown in the highlight custom color picker. */
export const EDITOR_HIGHLIGHT_CUSTOM_DEFAULT = "#fff3b0";

/** Default hex value shown in the background custom color picker. */
export const EDITOR_BACKGROUND_CUSTOM_DEFAULT = "#f2f2f2";

/** Preset highlight colors for the editor formatting toolbar. */
export const EDITOR_HIGHLIGHT_COLORS: { id: string; label: string; value: string }[] = [
  { id: "none", label: "None", value: "" },
  { id: "yellow", label: "Yellow", value: "#fff3b0" },
  { id: "orange", label: "Orange", value: "#fdebd0" },
  { id: "red", label: "Red", value: "#fadbd8" },
  { id: "green", label: "Green", value: "#d5f5e3" },
  { id: "slate", label: "Slate", value: "#e0e0e0" },
  { id: "purple", label: "Purple", value: "#ebdef0" },
  { id: "gray", label: "Gray", value: "#eaecee" },
];

/** Preset background colors applied via highlight for subtle text backgrounds. */
export const EDITOR_BACKGROUND_COLORS: { id: string; label: string; value: string }[] = [
  { id: "none", label: "None", value: "" },
  { id: "gray-light", label: "Light gray", value: "#f2f2f2" },
  { id: "gray", label: "Gray", value: "#e0e0e0" },
  { id: "brown", label: "Brown", value: "#efebe9" },
  { id: "orange", label: "Orange", value: "#fff8e1" },
  { id: "yellow", label: "Yellow", value: "#fffde7" },
  { id: "green", label: "Green", value: "#e8f5e9" },
  { id: "slate", label: "Slate", value: "#efeeec" },
];

/**
 * Highlight / background fills with alpha below this (0–1) let the theme show through,
 * so their text follows the theme ink instead of a fixed dark/light contrast ink.
 */
export const HIGHLIGHT_TRANSLUCENT_ALPHA_THRESHOLD = 0.5;

/** Text color for translucent highlight / background fills; tracks the active theme. */
export const HIGHLIGHT_TRANSLUCENT_INK = "var(--ko-text)";

/** Toolbar: strikethrough. */
export const EDITOR_TOOLBAR_STRIKETHROUGH_LABEL = "Strikethrough";

/** Toolbar: code block. */
export const EDITOR_TOOLBAR_CODE_BLOCK_LABEL = "Code block";

/** Toolbar: link. */
export const EDITOR_TOOLBAR_LINK_LABEL = "Link";

/** Toolbar aria: image alignment when an image is selected. */
export const EDITOR_TOOLBAR_IMAGE_ALIGN_ARIA = "Image alignment";

/** Toolbar aria: text alignment. */
export const EDITOR_TOOLBAR_TEXT_ALIGN_ARIA = "Text alignment";

/** Toolbar aria: voice / audio insert menu. */
export const EDITOR_TOOLBAR_AUDIO_ARIA = "Voice and audio";

/** Toolbar tip label for the combined voice/audio control. */
export const EDITOR_TOOLBAR_AUDIO_TIP = "Audio";

/** Toolbar menu: start an inline voice recording. */
export const EDITOR_TOOLBAR_RECORD_VOICE_LABEL = "Record voice note";

/** Toolbar menu: attach an existing audio file. */
export const EDITOR_TOOLBAR_ATTACH_AUDIO_LABEL = "Attach audio file";

/** Toolbar aria: block type picker. */
export const EDITOR_TOOLBAR_BLOCK_TYPE_ARIA = "Block type";

/** Align left control label. */
export const EDITOR_ALIGN_LEFT_LABEL = "Align left";

/** Align center control label. */
export const EDITOR_ALIGN_CENTER_LABEL = "Align center";

/** Align right control label. */
export const EDITOR_ALIGN_RIGHT_LABEL = "Align right";

/** Justify alignment control label. */
export const EDITOR_ALIGN_JUSTIFY_LABEL = "Justify";

/** HTML class markdown-it uses for GFM task lists. */
export const MARKDOWN_TASK_LIST_HTML_CLASS = "contains-task-list";

/** Input rule for GFM task items: `- [x] `, `* [ ] `, etc. */
export const MARKDOWN_TASK_ITEM_INPUT_REGEX = new RegExp(String.raw`^\s*([-+*])\s+\[([ xX])?\]\s$`);

/**
 * Bullet list input rule that ignores GFM task checkbox syntax (`- [x]`).
 * Skips any line where the marker is followed by `[`.
 */
export const MARKDOWN_BULLET_LIST_INPUT_REGEX = /^\s*([-+*])\s+(?!\[).+$/;

/** Regex patterns used to detect markdown syntax in pasted plain text. */
export const MARKDOWN_DETECTION_PATTERNS: RegExp[] = [
  /^#{1,6}\s/m,
  /^\s*[-*+]\s+\[[ xX]\]/m,
  /^\s*[-*+]\s+\S/m,
  /^\s*\d+\.\s/m,
  /^\s*>/m,
  /^```/m,
  /^(?:-{3,}|\*{3,}|_{3,})\s*$/m,
  /!\[[^\]]*\]\([^)]+\)/,
  /\[[^\]]+\]\([^)]+\)/,
  /\*\*[^*]+\*\*/,
  /__[^_]+__/,
  /~~[^~]+~~/,
  /==[^=]+==/,
  /\|.+\|/,
  /`[^`]+`/,
];

// ---------------------------------------------------------------------------
// Web demo / mobile
// ---------------------------------------------------------------------------

/** localStorage key for dismissing the standalone web app install banner. */
export const WEB_INSTALL_BANNER_DISMISS_KEY = "koWebInstallBannerDismissed";

// ---------------------------------------------------------------------------
// Product tour (coachmarks)
// ---------------------------------------------------------------------------

/** `data-tour-target` values used by coachmark spotlights. */
export const PRODUCT_TOUR_TARGETS = {
  createPage: "create-page",
  workspaceTree: "workspace-tree",
  slashMenu: "slash-menu",
  addImage: "add-image",
  addVoice: "add-voice",
  exportWorkspace: "export-workspace",
} as const;

/**
 * Explanation of page, folder, and workspace export for the first-run tour step.
 */
export const EXPORT_TOUR_BODY =
  "Download a page from its header, a folder from its menu, or the whole workspace from this button. Choose Markdown, HTML, or PDF. Images are included. Voice notes keep their title and duration, and the audio file comes along when the download is a ZIP.";

/** Eyebrow on the one-time export popover. */
export const EXPORT_FEATURE_NOTICE_EYEBROW = "New";

/** One-time popover for installs that finished the tour before export existed. */
export const EXPORT_FEATURE_NOTICE = {
  id: "export-notice",
  title: "Export your notes",
  body: "Download a page, a folder, or this workspace as Markdown, HTML, or PDF.",
  target: PRODUCT_TOUR_TARGETS.exportWorkspace,
} as const;

/** Dismiss control for the one-time export notice. */
export const EXPORT_FEATURE_NOTICE_DISMISS_LABEL = "Got it";

/** Product tour step copy (welcome → success). */
export const PRODUCT_TOUR_STEPS = [
  {
    id: "welcome",
    title: `Welcome to ${PRODUCT_NAME}`,
    body: "Your notes live on every New Tab - local-first, no account. A quick tour of the essentials.",
    target: null,
  },
  {
    id: "create-page",
    title: "Create a page",
    body: "Add a new page from the sidebar (+), or use New page on the dashboard.",
    target: PRODUCT_TOUR_TARGETS.createPage,
  },
  {
    id: "workspace-drag",
    title: "Drag to organize",
    body: "Drag pages and folders in the sidebar to nest them or move them around. Drop a page onto a folder to put it inside.",
    target: PRODUCT_TOUR_TARGETS.workspaceTree,
  },
  {
    id: "slash-menu",
    title: "Slash commands",
    body: "In the editor, type / to insert headings, lists, code, and more without leaving the keyboard.",
    target: PRODUCT_TOUR_TARGETS.slashMenu,
  },
  {
    id: "add-image",
    title: "Add an image",
    body: "Use the Image button in the toolbar to attach a picture. Files stay on this device.",
    target: PRODUCT_TOUR_TARGETS.addImage,
  },
  {
    id: "add-voice",
    title: "Add a voice note",
    body: "Open Audio in the toolbar to record a quick note or attach a file. Audio stays local with your page.",
    target: PRODUCT_TOUR_TARGETS.addVoice,
  },
  {
    id: "export",
    title: "Export your notes",
    body: EXPORT_TOUR_BODY,
    target: PRODUCT_TOUR_TARGETS.exportWorkspace,
  },
  {
    id: "success",
    title: "You're ready",
    body: "Explore freely - replay this tour anytime from Tour next to the theme control.",
    target: null,
  },
] as const;

/** Primary button on the welcome step. */
export const PRODUCT_TOUR_START_LABEL = "Start tour";

/** Advance to the next coachmark. */
export const PRODUCT_TOUR_NEXT_LABEL = "Next";

/** Go back to the previous coachmark. */
export const PRODUCT_TOUR_PREV_LABEL = "Back";

/** Finish the tour on the last step. */
export const PRODUCT_TOUR_DONE_LABEL = "Done";

/** Dismiss the tour without finishing every step. */
export const PRODUCT_TOUR_SKIP_LABEL = "Skip";

/** Padding around spotlighted tour targets, in pixels. */
export const PRODUCT_TOUR_SPOTLIGHT_PADDING_PX = 8;

/** Duration for coachmark spotlight/card motion, in milliseconds. */
export const PRODUCT_TOUR_TRANSITION_MS = 280;

/** Z-index for the product tour overlay above dialogs. */
export const PRODUCT_TOUR_Z_INDEX = 1200;

/** Viewport width below which the live demo shows a mobile experience notice. */
export const MOBILE_EXPERIENCE_MAX_WIDTH_PX = 768;

/** Title for the mobile experience notice on the live demo page. */
export const MOBILE_EXPERIENCE_NOTICE_TITLE = "Mobile experience notice";

/** Body copy explaining the demo works best on larger screens. */
export const MOBILE_EXPERIENCE_NOTICE_BODY =
  "This page is best viewed on a bigger device. For the full MyMemos experience, open the live demo on a desktop or tablet.";

/** CTA label that returns visitors to the marketing home page. */
export const MOBILE_EXPERIENCE_NOTICE_CTA = "Return to home page";

/** Public path for the marketing home page. */
export const MARKETING_HOME_PATH = "/";

// ---------------------------------------------------------------------------
// Export (Markdown / HTML / PDF)
// ---------------------------------------------------------------------------

/** Menu label / heading for exporting a single page. */
export const PAGE_EXPORT_LABEL = "Export page";

/** Menu label / heading for exporting a folder and everything nested inside it. */
export const FOLDER_EXPORT_LABEL = "Export folder";

/** Menu label / heading for exporting the whole Pages workspace. */
export const WORKSPACE_EXPORT_LABEL = "Export workspace";

/** Export format menu item: Markdown. */
export const EXPORT_FORMAT_MARKDOWN_LABEL = "Markdown (.md)";

/** Export format menu item: HTML. */
export const EXPORT_FORMAT_HTML_LABEL = "HTML (.html)";

/** Export format menu item: PDF via the browser print dialog. */
export const EXPORT_FORMAT_PDF_LABEL = "PDF (Print → Save as PDF)";

/** Inline error when an export cannot be produced. */
export const EXPORT_FAILED_MESSAGE = "Export failed. Please try again.";

/** Inline error when the chosen scope contains no pages or folders. */
export const EXPORT_EMPTY_MESSAGE = "Nothing to export here yet.";

/** Inline error when the browser blocks the print frame used for PDF export. */
export const EXPORT_PRINT_UNAVAILABLE_MESSAGE =
  "Printing is unavailable in this browser, so PDF export could not start.";

/** Milliseconds an inline export error stays visible before auto-dismissing. */
export const EXPORT_ERROR_DISMISS_MS = 4000;

/** Base filename (no extension) for full-workspace exports. */
export const EXPORT_WORKSPACE_ARCHIVE_NAME = `${PRODUCT_NAME}-workspace`;

/** ZIP subdirectory that holds copied image and audio attachments. */
export const EXPORT_ATTACHMENTS_DIR = "attachments";

/** Separator placed before numeric suffixes when export names collide (`Note`, `Note-2`). */
export const EXPORT_NAME_COLLISION_SEPARATOR = "-";

/** First numeric suffix used for a colliding export name. */
export const EXPORT_NAME_COLLISION_START = 2;

/** Maximum characters kept from a title when building an export path segment. */
export const EXPORT_FILE_NAME_MAX_LENGTH = 120;

/** File extensions used for export downloads and ZIP entries. */
export const EXPORT_FILE_EXTENSIONS = {
  markdown: ".md",
  html: ".html",
  pdf: ".pdf",
  zip: ".zip",
} as const;

/** MIME types for export download blobs. */
export const EXPORT_MIME_TYPES = {
  markdown: "text/markdown;charset=utf-8",
  html: "text/html;charset=utf-8",
  zip: "application/zip",
} as const;

/** Prefix of the placeholder line that stands in for a voice note in exported text. */
export const EXPORT_VOICE_NOTE_PLACEHOLDER_LABEL = "Voice note";

/** Alt text used for exported images that have no alt text of their own. */
export const EXPORT_IMAGE_DEFAULT_ALT = "Image";

/** Delay before revoking an export download object URL, in milliseconds. */
export const EXPORT_DOWNLOAD_REVOKE_DELAY_MS = 1000;

/** Fallback teardown delay for the hidden PDF print frame, in milliseconds. */
export const EXPORT_PRINT_CLEANUP_FALLBACK_MS = 60_000;

/** Maximum wait for exported images to load before opening the print dialog, in milliseconds. */
export const EXPORT_PRINT_IMAGE_LOAD_TIMEOUT_MS = 5000;

/** `lang` attribute on exported HTML / print documents. */
export const EXPORT_HTML_LANG = "en";

/** Status label shown on the export control while an export is running. */
export const EXPORT_IN_PROGRESS_LABEL = "Exporting…";

// ---------------------------------------------------------------------------
// Attachments / OPFS / voice / images
// ---------------------------------------------------------------------------

/** Subfolder under the attachment root for image files. */
export const ATTACHMENT_DIR_IMAGES = "images";

/** Subfolder under the attachment root for audio recordings. */
export const ATTACHMENT_DIR_AUDIO = "audio";

/** Reserved subfolder created alongside images/audio (future metadata exports). */
export const ATTACHMENT_DIR_DATABASE = "database";

/** MIME type for voice note recordings (Opus in WebM). */
export const VOICE_NOTE_MIME_TYPE = "audio/webm";

/** File extension for voice note recordings. */
export const VOICE_NOTE_FILE_EXTENSION = ".webm";

/** Prefix for generated voice note filenames. */
export const VOICE_NOTE_FILE_PREFIX = "voice";

/** Number of bars rendered in the saved voice note waveform. */
export const VOICE_NOTE_WAVEFORM_BARS = 48;

/** Number of bars kept visible in the live recording waveform. */
export const VOICE_NOTE_LIVE_WAVEFORM_BARS = 56;

/** Minimum normalized bar height (0-1) so silent passages stay visible. */
export const VOICE_NOTE_WAVEFORM_MIN_BAR = 0.08;

/** Default display title for a new voice note. */
export const VOICE_NOTE_DEFAULT_TITLE = "Voice Note";

/** Prefix for generated image attachment filenames. */
export const ATTACHMENT_IMAGE_FILE_PREFIX = "img";

/** Horizontal alignment options for embedded images. */
export const IMAGE_ALIGNMENTS = ["left", "center", "right"] as const;

/** Default alignment for newly inserted images. */
export const IMAGE_ALIGN_DEFAULT: (typeof IMAGE_ALIGNMENTS)[number] = "center";

/** Placeholder shown under an image until the user adds a caption. */
export const IMAGE_CAPTION_PLACEHOLDER = "Write a caption…";

/** Visual overflow hint shown when an inline image caption is clipped. */
export const IMAGE_CAPTION_OVERFLOW_HINT = "...";

/**
 * Image frame width (px) below which the floating toolbar collapses to a single
 * overflow menu so controls do not overflow narrow images.
 */
export const IMAGE_TOOLBAR_COMPACT_MAX_WIDTH_PX = 240;

/** Tooltip / aria for downloading an embedded image. */
export const IMAGE_DOWNLOAD_LABEL = "Download";

/** Tooltip / aria for the image overflow ("more") menu. */
export const IMAGE_MORE_OPTIONS_LABEL = "More options";

/** Overflow menu label for replacing the image file. */
export const IMAGE_REPLACE_LABEL = "Replace";

/** Overflow menu label for copying the image to the clipboard. */
export const IMAGE_COPY_LABEL = "Copy image";

/** Overflow menu / button label for deleting an embedded image. */
export const IMAGE_DELETE_LABEL = "Delete";

/** Checkerboard cell size (px) behind transparent images. */
export const IMAGE_TRANSPARENCY_CHECKER_SIZE_PX = 12;

/** Hidden OPFS directory name for attachment files (images, audio). */
export const ATTACHMENT_OPFS_ROOT_DIR = "mymemos-attachments";

/** Playback speeds cycled by clicking the speed control on voice notes. */
export const VOICE_NOTE_PLAYBACK_SPEEDS = [1, 1.5, 2] as const;

/** Error when attachment storage is unavailable in this browser. */
export const ATTACHMENT_FS_UNSUPPORTED_MESSAGE =
  "Attachments require a modern browser with private file storage (OPFS).";

/** Error when OPFS attachment root cannot be used. */
export const ATTACHMENT_STORAGE_UNAVAILABLE_MESSAGE = "Attachment storage is unavailable.";

/** Error when an attachment path is empty. */
export const ATTACHMENT_PATH_EMPTY_MESSAGE = "Attachment path is empty.";

/** Error when microphone access is denied. */
export const MICROPHONE_DENIED_MESSAGE =
  "Microphone access was denied. Voice notes need microphone permission to record.";

/** Error when getUserMedia / MediaRecorder is unavailable. */
export const MICROPHONE_UNSUPPORTED_MESSAGE =
  "Microphone recording is not supported in this browser.";

/** Error when Web Audio API is unavailable for waveforms. */
export const WEB_AUDIO_UNSUPPORTED_MESSAGE = "Web Audio API is not supported in this browser.";

/** Error when audio duration cannot be read from a blob. */
export const AUDIO_DURATION_READ_ERROR = "Could not read audio duration.";

/** Error when one or more images fail to save during multi-insert. */
export const IMAGE_INSERT_PARTIAL_FAILURE_MESSAGE =
  "Could not save one or more images. Please try again.";

/** Error when attaching an audio file from the picker fails. */
export const AUDIO_ATTACH_FAILURE_MESSAGE = "Could not attach the audio file. Please try again.";

/** Shown when an attachment image file cannot be loaded from OPFS. */
export const IMAGE_UNAVAILABLE_MESSAGE = "Image unavailable.";

/** Tooltip / aria for removing an embedded image. */
export const IMAGE_REMOVE_LABEL = "Remove image";

/** Aria label for the image alignment control group. */
export const IMAGE_ALIGN_GROUP_ARIA = "Align image";

/** Re-export theme types for consumers that import types alongside constants. */
export type { BuiltInThemeName, CustomThemeColors };
