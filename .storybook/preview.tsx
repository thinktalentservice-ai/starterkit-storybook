import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from "react";
import type { ComponentProps, ReactNode } from "react";
import type { Preview } from "@storybook/react-vite";
import { DocsContainer } from "@storybook/addon-docs/blocks";
import { GLOBALS_UPDATED, SET_GLOBALS } from "storybook/internal/core-events";
import { addons } from "storybook/preview-api";
import { themes } from "storybook/theming";
import { ThemeProvider, useColorScheme } from "@mui/material/styles";
import { createStarterkitTheme } from "@devopsthink/starterkit-theme/mui";
// Both brand presets, each scoped to [data-brand="<id>"] (scripts/gen-brands.mjs).
// Never import a raw presets/<id>.css here: it owns :root and would fight the toggle.
import "./brands.generated.css";
import "@devopsthink/starterkit-theme/styles.css";
import "@devopsthink/starterkit-badge-component/styles.css";
import "@devopsthink/starterkit-button-component/styles.css";
import "@devopsthink/starterkit-card-component/styles.css";
import "@devopsthink/starterkit-intro/styles.css";
import "@devopsthink/starterkit-layout/styles.css";
import "@devopsthink/starterkit-table/styles.css";
import "@devopsthink/starterkit-utility-component/styles.css";
import "./preview.css";

/** starterkit-theme's PRESET_IDS. Anything else falls back to the default. */
const BRANDS = ["think", "elemetrik"] as const;
type Brand = (typeof BRANDS)[number];
type Scheme = "light" | "dark";
type Globals = Record<string, unknown>;

const asBrand = (value: unknown): Brand => (BRANDS.includes(value as Brand) ? (value as Brand) : "think");
const asScheme = (value: unknown): Scheme => (value === "dark" ? "dark" : "light");

/** Everything goes on <html>: menus, toasts and tours portal to <body>, and the brand
 *  sheet's light rule needs data-brand and the scheme attribute on one element. */
function applyToRoot(scheme: Scheme, brand: Brand) {
  const root = document.documentElement;
  root.dataset.brand = brand;
  root.dataset.scheme = scheme;
  root.dataset.theme = scheme;
  root.dataset.muiColorScheme = scheme;
}

type PreviewWindow = Window & {
  __STORYBOOK_PREVIEW__?: { storyStoreValue?: { userGlobals: { get(): Globals } } };
};

/** <html> of the docs page around this frame, when this is an `inline: false` story.
 *  Storybook gives those frames no globals, so they copy the docs page's attributes. */
const hostRoot = (() => {
  try {
    const parent = window.parent as PreviewWindow;
    return parent !== window && parent.__STORYBOOK_PREVIEW__ ? parent.document.documentElement : null;
  } catch {
    return null; // embedded by another origin
  }
})();

const watchHost = (onChange: () => void) => {
  if (!hostRoot) return () => {};
  const observer = new MutationObserver(onChange);
  observer.observe(hostRoot, { attributeFilter: ["data-brand", "data-scheme"] });
  return () => observer.disconnect();
};

function useToolbar(globals: Globals): { scheme: Scheme; brand: Brand } {
  const hostScheme = useSyncExternalStore(watchHost, () => hostRoot?.dataset.scheme);
  const hostBrand = useSyncExternalStore(watchHost, () => hostRoot?.dataset.brand);
  return { scheme: asScheme(hostScheme ?? globals.scheme), brand: asBrand(hostBrand ?? globals.brand) };
}

// Docs pages without an inline story never run the decorator, so follow the globals here too.
// Nested story frames broadcast their own (default) globals to this page's channel, so read
// this page's store rather than trusting the event payload.
let docsScheme: Scheme = "light";
const channel = addons.getChannel();
const ownGlobals = (payload: Globals) =>
  (window as PreviewWindow).__STORYBOOK_PREVIEW__?.storyStoreValue?.userGlobals.get() ?? payload;
const onGlobals = ({ globals }: { globals: Globals }) => {
  if (hostRoot) return;
  const own = ownGlobals(globals);
  docsScheme = asScheme(own.scheme);
  applyToRoot(docsScheme, asBrand(own.brand));
};
channel.on(SET_GLOBALS, onGlobals);
channel.on(GLOBALS_UPDATED, onGlobals);

/** Docs page chrome (text, tables, code) in the toolbar's scheme. */
function SchemedDocs(props: ComponentProps<typeof DocsContainer>) {
  const [scheme, setScheme] = useState(docsScheme);
  useEffect(() => {
    const update = ({ globals }: { globals: Globals }) => setScheme(asScheme(ownGlobals(globals).scheme));
    setScheme(docsScheme);
    channel.on(GLOBALS_UPDATED, update);
    return () => channel.off(GLOBALS_UPDATED, update);
  }, []);
  return <DocsContainer {...props} theme={scheme === "dark" ? themes.dark : themes.light} />;
}

// Its palette is var(--token) strings, so it follows brand and scheme without a rebuild.
const muiTheme = createStarterkitTheme({ defaultColorScheme: "light" });

/** MUI owns data-mui-color-scheme on <html>; without this it could write its default
 *  back over the toolbar's choice. */
function SchemeSync({ scheme }: { scheme: Scheme }) {
  const { setMode } = useColorScheme();
  useEffect(() => setMode(scheme), [scheme, setMode]);
  return null;
}

function Workshop({ globals, children }: { globals: Globals; children: ReactNode }) {
  const { scheme, brand } = useToolbar(globals);
  useLayoutEffect(() => applyToRoot(scheme, brand), [scheme, brand]);
  return (
    <ThemeProvider theme={muiTheme} defaultMode={scheme} storageManager={null}>
      <SchemeSync scheme={scheme} />
      {/* Remount on brand change: the table reads tokens once per mount, and Chromium can
          leave transitioned colours on the previous brand. Scheme needs no remount. */}
      <div key={brand}>{children}</div>
    </ThemeProvider>
  );
}

const preview = {
  parameters: {
    layout: "fullscreen",
    controls: {
      expanded: true,
      matchers: { color: /(background|color)$/i, date: /Date$/i },
    },
    docs: { toc: true, container: SchemedDocs },
  },
  tags: ["autodocs"],
  // No `toolbar` block: the controls are the one-click toggles in manager.tsx.
  globalTypes: {
    scheme: { description: "Light or dark colour scheme" },
    brand: { description: "Which starterkit-theme preset supplies the tokens" },
  },
  initialGlobals: { scheme: "light", brand: "think" },
  decorators: [
    (Story, context) => (
      <Workshop globals={context.globals}>
        <Story />
      </Workshop>
    ),
  ],
} satisfies Preview;

export default preview;
