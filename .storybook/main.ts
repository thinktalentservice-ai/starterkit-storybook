import type { StorybookConfig } from "@storybook/react-vite";

const config = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.tsx"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y"],
  framework: "@storybook/react-vite",
  // Storybook 11 reads the sidebar order here; `parameters.options.storySort` is ignored.
  storySorts: [
    {
      order: [
        "Introduction",
        "Components",
        ["Badge", "Button", "Card", "KitTable", "EditableCell"],
        "Shell",
        ["FullLayout", "ProfileMenu", "Brand"],
        "Notification",
        "Utilities",
        ["CenteredLoader", "ErrorBoundary", "OfflineOverlay", "ConfigUtil"],
        "Intro",
        ["Overview", "IntroProvider", "IntroTour", "Controls"],
      ],
    },
  ],
} satisfies StorybookConfig;

export default config;
