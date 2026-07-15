const withBase = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;

export const siteConfig = {
  name: "PyrénIQ",
  tagline: "Coach trail IA pour une préparation qui s’adapte",
  appStoreId: "6784135539",
  appStoreUrl: "https://apps.apple.com/fr/app/pyr%C3%A9niq/id6784135539",
  supportEmail: "support@pyreniq.fr",
  seoTitle: "Coach trail IA et préparation ultra-trail — PyrénIQ",
  seoDescription:
    "PyrénIQ est l’application française de coach trail IA qui analyse tes activités Strava pour adapter ton entraînement et préparer trail ou ultra-trail.",
  legal: {
    privacy: withBase("confidentialite/"),
    support: withBase("support/"),
    accountDeletion: withBase("suppression-compte/"),
  },
  home: withBase(""),
} as const;
