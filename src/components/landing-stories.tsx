import type { ReactElement } from "react";
import { getT } from "@/lib/i18n-server";
import styles from "./landing-stories.module.css";

const stories = [
  {
    activity: "Studying",
    format: "Markdown",
    title: "Revisit a tricky problem on the train",
    body: "Export the statistics notes you made with AI and drop the file into your library. On the way to class, open it on your phone and jump to the probability problem you got stuck on yesterday.",
  },
  {
    activity: "Making a podcast",
    format: "PDF",
    title: "Agree on the questions before you record",
    body: "Share an interview outline with commenting enabled. Your guest signs in and flags a question that gives away the ending. Ask your AI to rewrite it, then send a link pinned to the version you’ll both use at the mic.",
  },
  {
    activity: "Building a side project",
    format: "HTML",
    title: "Give last month’s prototype a night mode",
    body: "You made a color picker with one AI. Ask another connected assistant to find it in your library and copy its current version. Try the darker palette in the copy while your friends keep using the original link.",
  },
] as const;

/** Three ways to use a personal library, from a first upload to reuse across AI tools. */
export default async function LandingStories(): Promise<ReactElement> {
  const t = await getT();
  return (
    <section className={styles.stories} id="stories" aria-labelledby="stories-heading">
      <h2 id="stories-heading">{t("What would you keep in your library?")}</h2>
      <ul className={styles.list}>
        {stories.map(story => (
          <li key={story.activity} className={styles.entry}>
            <p className={styles.context}>
              <span>{t(story.activity)}</span>
              <span className={styles.format}>{t(story.format)}</span>
            </p>
            <h3>{t(story.title)}</h3>
            <p className={styles.story}>{t(story.body)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
