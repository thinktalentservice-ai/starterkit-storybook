import type { Meta, StoryObj } from "@storybook/react-vite";
import { SnackbarHost, toastify } from "@devopsthink/starterkit-notification-component";

const meta = {
  title: "Notification/Snackbar",
  component: SnackbarHost,
} satisfies Meta<typeof SnackbarHost>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Types: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 8, padding: 16 }}>
      <SnackbarHost />
      {(["success", "error", "warn", "info"] as const).map((type) => (
        <button key={type} type="button" onClick={() => toastify(type, `${type} title`, `This is ${type}`)}>
          {type}
        </button>
      ))}
      <button
        type="button"
        onClick={() => {
          toastify("success", "First", "First");
          toastify("success", "Second", "Second");
        }}
      >
        two at once
      </button>
    </div>
  ),
};
