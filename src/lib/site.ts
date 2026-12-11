/**
 * Central site configuration.
 *
 * EDIT THIS FILE to personalise the app:
 *   - developerName   : your name (shown in the footer + About the Developer)
 *   - developerEmail  : your email (mailto: link in footer + About section)
 *
 * Everything else drives the business logic and should match the original
 * Python parking script (100 spots, 20000 Rial/hour, 12h police threshold).
 */
export const siteConfig = {
  name: "Parking Azimie",
  tagline: "Smart parking management for 100 spaces across 10 floors.",
  // <-- User replaces these two:
  developerName: "Your Name",
  developerEmail: "your.email@example.com",

  // Business constants (mirror the Python script)
  ratePerHour: 20000, // Rial per hour
  rateCurrency: "Rial",
  policeThresholdHours: 12,
  totalSpots: 100,
  floorsCount: 10,
  spacesPerFloor: 10,
} as const;

export type SiteConfig = typeof siteConfig;
