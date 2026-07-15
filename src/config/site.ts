const withBase = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;

export const siteConfig = {
  name: "PyrénIQ",
  tagline: "Ton coach IA sportif",
  appStoreUrl: "https://apps.apple.com/fr/app/pyr%C3%A9niq/id6784135539",
  supportEmail: "support@pyreniq.fr",
  seoTitle: "PyrénIQ — Ton coach IA sportif",
  seoDescription:
    "PyrénIQ analyse tes activités, ton objectif et ton ressenti pour t’aider à adapter ton entraînement et préparer tes prochaines courses.",
  legal: {
    privacy: withBase("confidentialite/"),
    support: withBase("support/"),
    accountDeletion: withBase("suppression-compte/"),
  },
  home: withBase(""),
} as const;
