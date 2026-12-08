"use client";

import { useEffect, useId, useState, type ReactElement } from "react";
import { useT } from "@/components/locale-provider";
import styles from "./landing-report.module.css";

const stages = [
  { id: "read", title: "First draft", note: "Your AI turned the hike into a journal. Open it on your phone on the way home." },
  { id: "review", title: "Lin’s note", note: "Lin signs in and asks about the summit. Take her question back to your AI." },
  { id: "deliver", title: "Share v2", note: "Pin the link to v2 for your hiking group. Find the same journal before your next trip." },
] as const;

// The fictional survey samples elevation every 200 m along a six-kilometre transect.
const elevations = [
  420, 426, 424, 442, 435, 456, 475, 468, 490, 510, 504, 532, 548, 540, 568, 590,
  608, 642, 630, 601, 608, 576, 550, 559, 526, 518, 490, 484, 458, 443, 430,
];
type Stage = (typeof stages)[number]["id"];

const height = (metres: number): number => 156 - (metres - 400) * 0.54;
const trace = elevations.map((metres, i) => `${i === 0 ? "M" : "L"}${i * 20} ${height(metres)}`).join(" ");

/** Draws the elevation series and reveals the measurement Lin asked for in v2. */
function ElevationProfile({ reviewed, official }: { reviewed: boolean; official: boolean }): ReactElement {
  const t = useT();
  const pattern = useId();
  return (
    <figure className={styles.figure}>
      <figcaption>{t("Elevation profile")}</figcaption>
      <div className={styles.graph}>
        <div className={styles.scale} aria-hidden="true">
          <span>600 m</span><span>500 m</span><span>400 m</span>
        </div>
        <div className={styles.plot}>
          <svg viewBox="0 0 600 156" preserveAspectRatio="none" role="img"
            aria-label={t(official ? "The elevation peaks at 642 m, 3.4 km from the start." : "The six-kilometre survey climbs from about 420 metres to a high point just beyond the halfway mark, then descends.")}>
            <defs>
              <pattern id={pattern} width="6" height="6" patternUnits="userSpaceOnUse">
                <path d="M0 6L6 0" stroke="#92ab80" strokeOpacity=".55" strokeWidth=".8" />
              </pattern>
            </defs>
            {[400, 500, 600].map(m => <line key={m} x1="0" x2="600" y1={height(m)} y2={height(m)} stroke="#d7decf" strokeDasharray={m === 400 ? undefined : "3 5"} />)}
            <path d={`${trace} L600 156 L0 156 Z`} fill="#e7eddf" />
            <path d={`${trace} L600 156 L0 156 Z`} fill={`url(#${pattern})`} />
            <path d={trace} fill="none" stroke="#46633f" strokeWidth="2.4" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            {reviewed && <line x1="340" x2="340" y1={height(642)} y2="156" stroke="#526d47" strokeDasharray="4 4" />}
          </svg>
          {reviewed && <span className={styles.peak} aria-hidden="true" />}
          {official && <span className={styles.measure} aria-hidden="true">642 m</span>}
        </div>
      </div>
      <div className={styles.distances} aria-hidden="true">
        <span>0 km</span><span>2 km</span><span>4 km</span><span>6 km</span>
      </div>
    </figure>
  );
}

/** An interactive, authored sample that carries a report from first reading to fixed-version delivery. */
export default function LandingReport(): ReactElement {
  const t = useT();
  const group = useId();
  const [stage, setStage] = useState<Stage>("read");
  useEffect(() => {
    function followFragment(): void {
      if (window.location.hash === "#review-note") setStage("review");
      if (window.location.hash === "#report") setStage("read");
    }
    followFragment();
    window.addEventListener("hashchange", followFragment);
    return () => window.removeEventListener("hashchange", followFragment);
  }, []);

  function selectStage(next: Stage): void {
    setStage(next);
    if (next !== "review" && window.location.hash === "#review-note") {
      // Reset the address so following the same cover link will select the note again.
      window.history.replaceState(window.history.state, "", "#report");
    }
  }

  const reviewing = stage === "review";
  const official = stage === "deliver";
  return (
    <div className={styles.study} id="review-note" tabIndex={-1}>
      <fieldset className={styles.steps}>
        <legend className={styles.srOnly}>{t("Explore the sample report")}</legend>
        {stages.map(({ id, title }) => (
          <label key={id} className={styles.choice}>
            <input type="radio" name={group} value={id} checked={stage === id} onChange={() => selectStage(id)}
              aria-labelledby={`${group}-title-${id}`} aria-describedby={stage === id ? `${group}-note` : undefined} />
            <span className={styles.stepTitle} id={`${group}-title-${id}`}>{t(title)}<span aria-hidden="true">→</span></span>
          </label>
        ))}
        <p className={styles.stepNotes} id={`${group}-note`}>
          {stages.map(({ id, note }) => <span key={id} aria-hidden={stage !== id}>{t(note)}</span>)}
        </p>
      </fieldset>

      <article className={styles.sheet} aria-live="polite" aria-atomic="true">
        <header className={styles.sheetTop}>
          <span>{t("Trail journal sample")}</span>
          <span className={styles.version}>{t(official ? "v2 · Official" : "v1 · Draft")}</span>
        </header>
        <h3>{t("North Ridge trail journal")}</h3>
        <p className={styles.lede}>{t("Six kilometres to the eastern pass.")}</p>
        <ElevationProfile reviewed={reviewing || official} official={official} />
        <div className={styles.finding}>
          <div aria-hidden={reviewing}>
            <strong>{t("From the trail")}</strong>
            <p>{t(official ? "The ridge reaches 642 m at 3.4 km, just beyond the halfway mark." : "The summit is just past halfway. From there the trail drops toward the pass.")}</p>
          </div>
          <div aria-hidden={!reviewing}>
            <p className={styles.selection}><mark>{t("The summit is just past halfway.")}</mark></p>
            <strong>{t("Lin · Hiking buddy")}</strong>
            <blockquote>{t("“How high was it? How far had we walked?”")}</blockquote>
          </div>
        </div>
      </article>
    </div>
  );
}
