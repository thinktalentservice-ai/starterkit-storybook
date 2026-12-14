import type { ReactElement } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { IntroAutoStartSwitch, IntroHelpButton, IntroProvider } from "@devopsthink/starterkit-intro";
import { demoDoc, memoryFetch } from "./fixtures";

/**
 * Both controls read the provider through `useIntro()`, so each story wraps
 * them in one. They are styled by the package and themed by host tokens.
 */
const withProvider = (storageKey: string, hasIntro = true) =>
  function ProviderDecorator(Story: () => ReactElement) {
    return (
      <IntroProvider pathname="/" baseUrl="/intro" autoStart={false} storageKey={storageKey} fetchIntro={memoryFetch(hasIntro ? demoDoc : null)}>
        <div className="sb-demo" style={{ minHeight: 0, padding: 24 }}>
          <div className="tools" style={{ display: "inline-flex" }}>
            <Story />
          </div>
        </div>
      </IntroProvider>
    );
  };

export default {
  title: "Intro/Controls",
  parameters: { docs: { story: { inline: false, height: "140px" } } },
} satisfies Meta;

export const HelpButton: StoryObj<typeof IntroHelpButton> = {
  name: "IntroHelpButton",
  render: (args) => <IntroHelpButton {...args} />,
  args: { label: "Start page intro" },
  decorators: [withProvider("sb-intro:help")],
  parameters: {
    docs: { description: { story: "Starts the tour for the current page. Disabled when the page has no intro." } },
  },
};

export const HelpButtonDisabled: StoryObj<typeof IntroHelpButton> = {
  name: "IntroHelpButton (no intro)",
  render: (args) => <IntroHelpButton {...args} />,
  decorators: [withProvider("sb-intro:help-off", false)],
};

export const AutoStartSwitch: StoryObj<typeof IntroAutoStartSwitch> = {
  name: "IntroAutoStartSwitch",
  render: (args) => <IntroAutoStartSwitch {...args} />,
  args: { label: "Show intro on new pages" },
  decorators: [withProvider("sb-intro:switch")],
  parameters: {
    docs: {
      description: {
        story: "Turns auto-start off for every page. The choice is stored under the provider's `storageKey`.",
      },
    },
  },
};
