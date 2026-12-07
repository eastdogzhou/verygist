// Platform-level copy, aimed at whoever is about to publish something. Every page that a READER
// can be sent to must override the description — otherwise Next merges this one down and the
// share card for someone's report ends up advertising the uploader. See /s/[slug]'s
// generateMetadata, which is the page that mistake actually reached.
//
// Names what people publish (reports, dashboards) instead of what they drag (.zip), because the
// formats are an implementation detail and people need to recognize their own work in the description.
/** The platform's own copy (English source; translated at render time). Exported so the pages a
 *  READER lands on can assert they never inherit it. */
export const platformCopy = {
  title: "verygist | A library for your AI work",
  description: "Keep notes, reports and prototypes from different AI tools together. Read them on your phone, share a version with a friend and return to it for your next idea.",
} as const;
