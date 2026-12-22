import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  isLoopbackHostname,
  normalizeOrigin,
  parseBoolean,
  parseNumber,
  resolveServiceOrigin,
} from "@devopsthink/starterkit-config-util";
import {
  decodeEnvJson,
  describeEnvJsonKeyChanges,
  unknownKeys,
} from "@devopsthink/starterkit-config-util/env-json";
import { buildCompressedPayload } from "@devopsthink/starterkit-config-util/payload";
import { sunEditorExtraOptions } from "@devopsthink/starterkit-config-util/suneditor";
import { CompressionUtils } from "@devopsthink/starterkit-app-security";
import "suneditor/css/editor";
import "suneditor/css/contents";
import "./suneditor.css";

/*
 * config-util is a mechanism library with no UI, so each story is a live form around
 * one function. Everything here runs the published package, in the browser.
 * `./storage` and `./fetch` need a configured app (secret, cookies, a gateway) and
 * are left out.
 */
const meta = {
  title: "Utilities/ConfigUtil",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const field: CSSProperties = { font: "inherit", padding: "6px 8px", width: "100%", boxSizing: "border-box" };
const mono: CSSProperties = { fontFamily: "ui-monospace, monospace", fontSize: 13 };
const card: CSSProperties = { display: "grid", gap: 12, maxWidth: 720 };
const out: CSSProperties = { ...mono, margin: 0, padding: 12, whiteSpace: "pre-wrap", wordBreak: "break-all", background: "rgba(127,127,127,.12)", borderRadius: 6 };

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label style={{ display: "grid", gap: 4 }}>
      <span style={{ fontSize: 12, opacity: 0.7 }}>{label}</span>
      {children}
    </label>
  );
}

/** Which origin does the app call? Same arguments to both resolvers; only `resolveServiceOrigin` reads the page. */
function OriginDemo() {
  const [value, setValue] = useState("https://dev.example.com");
  const [fallback, setFallback] = useState("");
  const [hostname, setHostname] = useState("app.example.com");
  const location = { hostname, origin: `https://${hostname}` };
  return (
    <div style={card}>
      <Row label="configured value (NEXT_PUBLIC_SERVICE_URL)">
        <input style={field} value={value} onChange={(e) => setValue(e.target.value)} />
      </Row>
      <Row label="fallback">
        <input style={field} value={fallback} onChange={(e) => setFallback(e.target.value)} />
      </Row>
      <Row label="page hostname (try localhost, 127.0.0.1, 192.168.1.5, app.example.com)">
        <input style={field} value={hostname} onChange={(e) => setHostname(e.target.value)} />
      </Row>
      <pre style={out}>
        {`isLoopbackHostname(${JSON.stringify(hostname)})  ->  ${isLoopbackHostname(hostname)}\n` +
          `normalizeOrigin(value, fallback)               ->  ${JSON.stringify(normalizeOrigin(value, fallback))}\n` +
          `resolveServiceOrigin(value, fallback, page)    ->  ${JSON.stringify(resolveServiceOrigin(value, fallback, location))}`}
      </pre>
      <p style={{ margin: 0, fontSize: 13, opacity: 0.8 }}>
        On a loopback host the configured value applies. Anywhere else the app resolves to the page&apos;s own origin, so one
        build served from several hostnames never calls another environment.
      </p>
    </div>
  );
}

export const ServiceOrigin: Story = { render: () => <OriginDemo /> };

const SAMPLE_ENV = JSON.stringify(
  { envVariables: { NEXT_PUBLIC_IDLE_TIME: 3600, NEXT_PUBLIC_LOGOUT: "yes", LOGOUT: "no", REACT_APP_oldKey: 1 } },
  null,
  2,
);

/** env.json keys arrive in `.env` dialect; the decoder strips one `NEXT_PUBLIC_` prefix and says what it did. */
function EnvJsonDemo() {
  const [text, setText] = useState(SAMPLE_ENV);
  let body: string;
  try {
    const result = decodeEnvJson(text);
    const declared = new Set(["IDLE_TIME", "LOGOUT"]);
    body =
      `overrides:   ${JSON.stringify(result.overrides)}\n` +
      `renamed:     ${JSON.stringify(result.renamed)}\n` +
      `collisions:  ${JSON.stringify(result.collisions)}\n` +
      `unknown (config declares IDLE_TIME, LOGOUT): ${JSON.stringify(unknownKeys(result.overrides, declared))}\n\n` +
      describeEnvJsonKeyChanges(result).join("\n");
  } catch (error) {
    body = `THROWS: ${(error as Error).message}`;
  }
  return (
    <div style={card}>
      <Row label="env.json (plaintext `envVariables` form; the encrypted `configEnv` blob decodes the same way)">
        <textarea style={{ ...field, ...mono, minHeight: 160 }} value={text} onChange={(e) => setText(e.target.value)} />
      </Row>
      <pre style={out}>{body}</pre>
    </div>
  );
}

export const EnvJson: Story = { render: () => <EnvJsonDemo /> };

/** The request body sent to the Java services: `{"payload":"<base64>"}`, gzip by default or zlib deflate. The `{ payload }` object is the default; `stringify` returns the string. */
function PayloadDemo() {
  const [text, setText] = useState('{"answers":[1,2,3],"user":"demo"}');
  const [method, setMethod] = useState<"gzip" | "deflate">("gzip");
  const [stringify, setStringify] = useState(false);
  let body: string;
  try {
    const obj: unknown = JSON.parse(text);
    const built = stringify ? buildCompressedPayload(obj, method, true) : buildCompressedPayload(obj, method, false);
    const request = typeof built === "string" ? built : JSON.stringify(built);
    const { payload } = JSON.parse(request) as { payload: string };
    const back =
      method === "gzip" ? CompressionUtils.decompressJWT(payload) : CompressionUtils.decompressFflate(payload);
    body = `returns ${typeof built === "string" ? "a string" : "an object"} (${request.length} chars when serialised):\n${request}\n\nround trip:\n${back}`;
  } catch (error) {
    body = `THROWS: ${(error as Error).message}`;
  }
  return (
    <div style={card}>
      <Row label="JSON to send">
        <textarea style={{ ...field, ...mono, minHeight: 90 }} value={text} onChange={(e) => setText(e.target.value)} />
      </Row>
      <Row label="method">
        <select style={field} value={method} onChange={(e) => setMethod(e.target.value as "gzip" | "deflate")}>
          <option value="gzip">gzip (default)</option>
          <option value="deflate">deflate (zlib)</option>
        </select>
      </Row>
      <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <input type="checkbox" checked={stringify} onChange={(e) => setStringify(e.target.checked)} />
        stringify (off, the default, returns the <code>{"{ payload }"}</code> object)
      </label>
      <pre style={out}>{body}</pre>
    </div>
  );
}

export const CompressedPayload: Story = { render: () => <PayloadDemo /> };

const SAMPLE_HTML =
  '<p style="color:#d6336c" id="intro">Inline colour and an id</p><p><strong>Bold</strong> and <a href="https://example.com">a link</a></p>';

/** Seeded once at mount; the parent remounts it with `key` to start again. */
function Editor({ keepAll, onChange }: { keepAll: boolean; onChange: (html: string) => void }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const setupRef = useRef({ keepAll, onChange });

  useEffect(() => {
    const host = hostRef.current;
    let destroy: (() => void) | undefined;
    let cancelled = false;
    void import("suneditor").then(({ default: suneditor, plugins }) => {
      if (cancelled || !host) return;
      const { keepAll: all, onChange: emit } = setupRef.current;
      // SunEditor hides its target and adds siblings, so React must not own the node.
      const target = document.createElement("textarea");
      host.appendChild(target);
      const editor = suneditor.create(target, {
        ...sunEditorExtraOptions,
        ...(all ? {} : { attributeWhitelist: { iframe: "style" } }),
        plugins: [plugins.list, plugins.link, plugins.image, plugins.video],
        buttonList: [["bold", "italic", "underline", "list", "link", "image", "video", "codeView"]],
        image: { ...sunEditorExtraOptions.image, createFileInput: false },
        minHeight: "140px",
        value: SAMPLE_HTML,
        events: {
          onload: ({ $ }) => emit($.html.get() as string),
          onChange: ({ data }) => emit(data),
        },
      });
      destroy = () => editor.destroy();
    });
    return () => {
      cancelled = true;
      destroy?.();
      host?.replaceChildren();
    };
  }, []);

  return <div ref={hostRef} />;
}

/** The shared SunEditor v3 options in a real editor, and what the attribute filter leaves of the sample. */
function SunEditorDemo() {
  const [keepAll, setKeepAll] = useState(true);
  const [html, setHtml] = useState("");
  return (
    <div style={card}>
      <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <input type="checkbox" checked={keepAll} onChange={(e) => setKeepAll(e.target.checked)} />
        <span>
          keep every attribute (the default; off passes <code>{'attributeWhitelist: { iframe: "style" }'}</code>)
        </span>
      </label>
      <Editor key={String(keepAll)} keepAll={keepAll} onChange={setHtml} />
      <pre style={out}>{`loaded:\n${SAMPLE_HTML}\n\nsaved:\n${html}`}</pre>
      <pre style={out}>{`sunEditorExtraOptions = ${JSON.stringify(sunEditorExtraOptions, null, 2)}`}</pre>
    </div>
  );
}

export const SunEditorOptions: Story = { render: () => <SunEditorDemo /> };

const SAMPLES = ["true", "TRUE", "yes", "1", "on", "false", "0", "", "off", "nope", "42", "3.5x"];

/** Build-time flags are strings; the parsers decide what counts as on. */
export const EnvParsing: Story = {
  render: () => (
    <table style={{ ...mono, borderCollapse: "collapse" }}>
      <thead>
        <tr>
          {["value", "parseBoolean", "parseNumber(v, -1)"].map((h) => (
            <th key={h} style={{ textAlign: "left", padding: "4px 16px 4px 0" }}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {SAMPLES.map((v) => (
          <tr key={v || "(empty)"}>
            <td style={{ padding: "2px 16px 2px 0" }}>{JSON.stringify(v)}</td>
            <td>{String(parseBoolean(v))}</td>
            <td>{String(parseNumber(v, -1))}</td>
          </tr>
        ))}
      </tbody>
    </table>
  ),
};
