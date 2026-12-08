import type { Metadata } from "next";
import type { ReactElement } from "react";
import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { ArrowDownRight, ArrowRight, ArrowUpRight, BookOpen, FileText, Globe, Layers, MessageCircle, PanelsTopLeft, Presentation } from "lucide-react";
import LandingConnect from "@/components/landing-connect";
import LandingStories from "@/components/landing-stories";
import LandingReport from "@/components/landing-report";
import { appPath } from "@/lib/app-path";
import { getLocale, getT } from "@/lib/i18n-server";
import { marketingMetadata } from "@/lib/marketing-metadata";
import { resolvePublicBase } from "@/lib/publish-skill";
import styles from "./welcome.module.css";

const repo = "https://github.com/eastdogzhou/verygist";
const title = "verygist | A library for the work you make with AI";
const description = "Keep what you make with different AI tools in one personal library. Read it on your phone, share it with a friend and pick it up with another assistant.";

export async function generateMetadata(): Promise<Metadata> {
  const [requestHeaders, locale, t] = await Promise.all([headers(), getLocale(), getT()]);
  return marketingMetadata({
    base: resolvePublicBase(requestHeaders), path: "/welcome", locale,
    title: t(title), description: t(description),
  });
}

/** An interactive introduction to the personal library and its agent connections. */
export default async function WelcomePage(): Promise<ReactElement> {
  const [t, locale, requestHeaders] = await Promise.all([getT(), getLocale(), headers()]);
  const chinese = locale === "zh-CN";
  const roadmap = chinese ? `${repo}/blob/main/docs/PRD.md` : `${repo}/blob/main/ROADMAP.md`;

  return (
    <div className={styles.page} id="top">
      <header className={styles.header}>
        <div className={styles.navbar}>
          <a className={styles.wordmark} href="#top" aria-label={t("verygist product tour")}>
            <Image src={appPath("/brand/logo.png")} width={130} height={43} alt="verygist" priority />
          </a>
          <nav className={styles.navlinks} aria-label={t("On this page")}>
            <a href="#report">{t("Product tour")}</a>
            <a href="#stories">{t("Everyday uses")}</a>
          </nav>
          <a className={styles.language} href={appPath(`/welcome?lang=${chinese ? "en" : "zh-CN"}`)}
            lang={chinese ? "en" : "zh-CN"} hrefLang={chinese ? "en" : "zh-CN"}>
            <Globe size={15} aria-hidden="true" />{chinese ? "EN" : "中文"}
          </a>
          <a className={styles.navAction} href="#connect">{t("Connect my AI")} <ArrowDownRight size={16} aria-hidden="true" /></a>
        </div>
      </header>
      <main>
        <section className={styles.hero} aria-labelledby="welcome-title">
          <div className={styles.heroText}>
            <p className={styles.eyebrow}><span />{t("A library for your AI work")}</p>
            <h1 id="welcome-title">{t("Leave the desk.")}<br /><em>{t("Take the report.")}</em></h1>
            <p className={styles.lede}>{t("Keep your AI notes, pages and prototypes together. Read on your phone, share with friends and revise with another assistant.")}</p>
            <div className={styles.heroActions}>
              <a className={styles.primary} href="#report">{t("Explore the sample report")} <ArrowDownRight size={19} aria-hidden="true" /></a>
              <a className={styles.textLink} href="#connect">{t("Set up WorkBuddy or Codex")} <ArrowRight size={16} aria-hidden="true" /></a>
            </div>
          </div>
          <figure className={styles.cover}>
            <div className={styles.coverLabel}>
              <span><BookOpen size={16} aria-hidden="true" />{t("Field notes")}</span>
              <span>{t("6 km hike")}</span>
            </div>
            <div className={styles.mapFrame}>
              <Image className={styles.terrain} src={appPath("/brand/north-ridge.webp")} width={1280} height={960}
                alt={t("Layered topographic relief model of the fictional North Ridge study area")} priority />
              <a className={styles.annotation} href="#review-note">
                <MessageCircle size={15} aria-hidden="true" />
                {t("How high is the peak?")}
                <ArrowDownRight size={13} aria-hidden="true" />
              </a>
            </div>
            <figcaption>
              <span className={styles.coverTitle}>{t("North Ridge trail journal")}</span>
              <span className={styles.coverMeta}>{t("Sample report")} <span aria-hidden="true">/</span> v1</span>
            </figcaption>
          </figure>
        </section>
        <div className={styles.formats}>
          <span className={styles.formatTitle}>{t("Bring the finished file")}</span>
          <span><FileText aria-hidden="true" />{t("Markdown reports")}</span>
          <span><PanelsTopLeft aria-hidden="true" />{t("Interactive HTML")}</span>
          <span><Presentation aria-hidden="true" />{t("PDF and Office")}</span>
        </div>
        <section className={styles.tour} id="report" aria-labelledby="report-heading">
          <div className={styles.sectionIntro}>
            <h2 id="report-heading">{t("Inside a trail journal")}</h2>
            <p>{t("See how a hiking buddy’s question makes it into the final draft.")}</p>
          </div>
          <LandingReport />
        </section>
        <LandingConnect base={resolvePublicBase(requestHeaders)} />
        <LandingStories />
        <section className={styles.hosting} id="hosting" aria-labelledby="hosting-heading">
          <div>
            <h2 id="hosting-heading">{t("Start with a file you already have.")}</h2>
            <p className={styles.reuse}>{t("Have notes or a page on your computer? Upload the file to your library, then choose who can see it.")}</p>
            <Link className={styles.textLink} href="/">{t("Open the workspace")} <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <div className={styles.hostCopy}>
            <p className={styles.status}><span />{t("Personal cloud edition in development")}</p>
            <p>{t("We’re building an online edition with a small free allowance. As your library grows, you’ll be able to pay for more works and storage.")}</p>
            <a className={styles.textLink} href={roadmap}>{t("See the roadmap")} <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
        </section>
      </main>
      <footer className={styles.footer}>
        <span className={styles.footerName}><Layers size={16} aria-hidden="true" /> {t("verygist open-source core")}</span>
        <Link href="/me">{t("Library on this instance")} <ArrowUpRight size={14} aria-hidden="true" /></Link>
        <a href={repo}>GitHub <ArrowUpRight size={14} aria-hidden="true" /></a>
        <Link href="/for-agents">{t("Full connection guide")} <ArrowRight size={14} aria-hidden="true" /></Link>
      </footer>
    </div>
  );
}
