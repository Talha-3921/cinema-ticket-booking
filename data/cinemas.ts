import type { Cinema } from "@/types";

/** Fictional venues and addresses for the university demonstration. */
export const cinemas: Cinema[] = [
  {
    id: "cinema-aurora-islamabad",
    name: "Aurora Picture House",
    city: "Islamabad",
    location: "Crescent Quarter",
    address: "12 Crescent Walk, Crescent Quarter (fictional address)",
    supportedFormats: ["2D", "3D"],
  },
  {
    id: "cinema-lantern-lahore",
    name: "Lantern Cinema",
    city: "Lahore",
    location: "Garden Arcade",
    address: "8 Lantern Lane, Garden Arcade (fictional address)",
    supportedFormats: ["2D"],
  },
  {
    id: "cinema-tidal-karachi",
    name: "Tidal Screens",
    city: "Karachi",
    location: "Harbour Court",
    address: "21 Tidal Avenue, Harbour Court (fictional address)",
    supportedFormats: ["2D", "3D"],
  },
];
