import type { MetadataRoute } from "next";
import { appPath } from "@/lib/app-path";

/** Web App Manifest enabling Add-to-Home-Screen mobile reading for verygist. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "verygist · 非常吉思特",
    short_name: "verygist",
    description: "Publish, organize, and read AI-generated pages, Markdown notes, and documents across desktop and mobile.",
    start_url: appPath("/me"),
    display: "standalone",
    background_color: "#fdfdfd",
    theme_color: "#557341",
    icons: [
      {
        src: appPath("/icon.png"),
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
