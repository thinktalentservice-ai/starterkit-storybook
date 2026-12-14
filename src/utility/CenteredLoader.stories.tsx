import type { Meta, StoryObj } from "@storybook/react-vite";
import { CenteredLoader } from "@devopsthink/starterkit-utility-component";

const meta = {
  title: "Utilities/CenteredLoader",
  component: CenteredLoader,
  // Covers the whole viewport; an iframe keeps it off the rest of the docs page.
  parameters: { docs: { story: { inline: false, height: "320px" } } },
  args: { fullScreen: false },
} satisfies Meta<typeof CenteredLoader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const FullScreen: Story = { args: { fullScreen: true, showLabel: true } };
export const Tones: Story = {
  render: () => (
    <div style={{ display: "flex" }}>
      {(["primary", "secondary", "accent", "success", "warning", "danger", "info", "neutral"] as const).map((tone) => (
        <CenteredLoader key={tone} tone={tone} fullScreen={false} showLabel label={tone} />
      ))}
    </div>
  ),
};

const box = { width: 400, outline: "1px dashed var(--fg2)", textAlign: "left" } as const;
const parents = {
  "block-height": { ...box, height: 240 },
  "flex-row-height": { ...box, display: "flex", height: 240 },
  "flex-row-min-height": { ...box, display: "flex", minHeight: 240 },
  "flex-column-min-height": { ...box, display: "flex", flexDirection: "column", minHeight: 240 },
  "grid-min-height": { ...box, display: "grid", minHeight: 240 },
} as const;

/** Inline mode must sit dead centre of whatever box it is dropped into. */
export const Contained: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 16, padding: 16 }}>
      {Object.entries(parents).map(([name, style]) => (
        <div key={name} data-parent={name} style={style}>
          <CenteredLoader fullScreen={false} showLabel label={name} />
        </div>
      ))}
    </div>
  ),
};

/** A transformed ancestor traps `position: fixed`; the loader must still hit screen centre. */
export const Trapped: Story = {
  render: () => (
    <div style={{ transform: "translateZ(0)", overflow: "hidden", width: 300, height: 200, margin: 40 }}>
      <CenteredLoader />
    </div>
  ),
};
