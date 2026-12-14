import { useLayoutEffect } from "react";
import type { ReactNode } from "react";
import type { Decorator } from "@storybook/react-vite";
import bootstrapCss from "bootstrap/dist/css/bootstrap.min.css?inline";
import "simplebar-react/dist/simplebar.min.css";

let users = 0;
let sheet: HTMLStyleElement | undefined;

/** Bootstrap is a host prerequisite of the layout package only, and its reset would
 *  restyle every other library's stories. So it is attached while a layout story is
 *  mounted, and first in <head> so the package's own stylesheet still wins. */
function Bootstrap({ children }: { children: ReactNode }) {
  useLayoutEffect(() => {
    if (users++ === 0) {
      sheet = document.createElement("style");
      sheet.dataset.bootstrap = "";
      sheet.textContent = bootstrapCss;
      document.head.prepend(sheet);
    }
    return () => {
      if (--users === 0) sheet?.remove();
    };
  }, []);
  return <>{children}</>;
}

export const withBootstrap: Decorator = (Story) => (
  <Bootstrap>
    <Story />
  </Bootstrap>
);
