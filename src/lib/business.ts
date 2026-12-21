/**
 * Single source of truth for client details.
 * Anything not yet confirmed by RamGold Fitness is `null` or flagged, and the
 * interface adapts: nothing unverified is shown as fact.
 */
export const business = {
  name: "RamGold Fitness",
  category: "Premium Fitness Club",
  tagline: ["Strength", "Transformation", "Performance"],

  address: {
    lines: ["3rd Floor, The Biswal Building", "In Front of Old Stadium", "Old Stadium Road", "Balasore, Odisha – 756001"],
    street: "3rd Floor, The Biswal Building, In Front of Old Stadium, Old Stadium Road",
    city: "Balasore",
    region: "Odisha",
    postalCode: "756001",
    country: "IN",
  },

  /** Public business lines only. The recruitment number must never be added here. */
  phones: [
    { label: "+91 99373 48262", tel: "+919937348262" },
    { label: "+91 95563 28262", tel: "+919556328262" },
  ],

  instagram: { handle: "@ramgold_fitness", url: "https://www.instagram.com/ramgold_fitness/" },

  /** Advertised on the client's Instagram. Set `show` to false once it is no longer news. */
  opening: { show: true, label: "Grand opening", date: "4 January 2027" },

  /**
   * Set `confirmed` to true once the owner confirms which number receives
   * WhatsApp enquiries. Until then the form runs as a labelled demo.
   */
  whatsapp: { number: "919937348262", confirmed: false },

  /** Days and times offered for consultations are samples until the club sets them. Weekday 0 is Sunday. */
  consultation: { opensOn: "2027-01-04", closedWeekdays: [0], times: ["7:00 am", "8:30 am", "10:00 am", "4:30 pm", "6:00 pm", "7:30 pm"] },

  /** Add the verified Google Maps links here. Until then no map or directions link is shown. */
  maps: { directionsUrl: null as string | null, embedUrl: null as string | null },

  /** Set to null once the club's own photography replaces the files in /public/images. */
  imageryNote: "Representative imagery. RamGold club photography to follow." as string | null,

  /** Allow search engines to index the site. Keep false while this is a demo. */
  indexable: false,
};

/** Netlify provides URL during the build. Set NEXT_PUBLIC_SITE_URL to override it. */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.URL ?? "http://localhost:3000";

export const navigation = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Experience", href: "#experience" },
  { label: "Membership", href: "#membership" },
  { label: "Location", href: "#location" },
] as const;

export const interests = [
  "Membership availability",
  "Strength",
  "Transformation",
  "Overall fitness",
  "Weight loss",
  "Muscle building",
  "Personal training",
  "Group training",
  "Joining a plan",
  "Visiting the club",
] as const;
export type Interest = (typeof interests)[number];
