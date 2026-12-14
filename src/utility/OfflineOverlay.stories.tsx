import { useEffect } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { OfflineOverlay } from "@devopsthink/starterkit-utility-component";
import type { OfflineOverlayProps } from "@devopsthink/starterkit-utility-component";

const meta = {
  title: "Utilities/OfflineOverlay",
  component: OfflineOverlay,
  // Covers the whole viewport; an iframe keeps it off the rest of the docs page.
  parameters: { docs: { story: { inline: false, height: "320px" } } },
} satisfies Meta<typeof OfflineOverlay>;

export default meta;
type Story = StoryObj<typeof meta>;

const page = { padding: 24, color: "var(--fg1)", fontFamily: "var(--font-body)" } as const;

/** Follows the real connection, and reloads when it returns. */
export const Default: Story = {
  render: (args) => (
    <div style={page}>
      <p>Switch the network off in your browser's developer tools to see the overlay.</p>
      <OfflineOverlay {...args} />
    </div>
  ),
};

function SimulatedOffline(props: OfflineOverlayProps) {
  // Runs after the overlay's own effect, so its listener is already bound.
  useEffect(() => {
    window.dispatchEvent(new Event("offline"));
  }, []);
  return (
    <div style={page}>
      <p>Page content behind the overlay.</p>
      <OfflineOverlay {...props} onReconnect={() => {}} />
    </div>
  );
}

/** For review without cutting the network. Kept off the docs page, which it would cover. */
export const Offline: Story = {
  tags: ["!autodocs"],
  render: (args) => <SimulatedOffline {...args} />,
};
