import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ErrorBoundary, ErrorFallback } from "@devopsthink/starterkit-utility-component";

const meta = {
  title: "Utilities/ErrorBoundary",
  component: ErrorBoundary,
} satisfies Meta<typeof ErrorBoundary>;

export default meta;
type Story = StoryObj<typeof meta>;

let armed = false;
function Widget() {
  if (armed) throw new Error("Widget exploded while rendering");
  return <p style={{ color: "var(--fg1)" }}>Widget is healthy.</p>;
}

function Demo() {
  const [, setTick] = useState(0);
  return (
    <div style={{ padding: 24 }}>
      <button
        type="button"
        onClick={() => {
          armed = true;
          setTick((n) => n + 1);
        }}
      >
        Break the widget
      </button>
      <ErrorBoundary showStack onReset={() => { armed = false; }}>
        <Widget key={String(armed)} />
      </ErrorBoundary>
    </div>
  );
}

export const CatchAndRetry: Story = { render: () => <Demo /> };

export const Page: Story = {
  render: () => <ErrorFallback error={new Error("Something failed on the server")} showStack />,
};
export const RouteNotFound: Story = {
  render: () => <ErrorFallback error={{ status: 404, statusText: "Not Found", data: "No such page." }} />,
};
