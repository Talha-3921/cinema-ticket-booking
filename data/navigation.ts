export const navigation = [
  { label: "Home", href: "/", icon: "/assets/icons/nav-home.svg" },
  { label: "Explore", href: "/explore", icon: "/assets/icons/nav-explore.svg" },
  { label: "About", href: "/about", icon: "/assets/icons/nav-about.svg" },
  {
    label: "My Tickets",
    href: "/my-tickets",
    icon: "/assets/icons/nav-ticket.svg",
  },
] as const;

export const mockLocations = ["Islamabad", "Lahore", "Karachi"] as const;
