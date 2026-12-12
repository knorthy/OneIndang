
// The service lists live in servicesData.js (one copy). Re-exported so older imports keep working.
export { E_SERVICES, FEATURED_SERVICES, POPULAR_SERVICES, SERVICE_GUIDES, SERVICES_CONTENT } from './servicesData';

// --- MAIN SERVICES ---
// --- MAIN SERVICES ---
export const MAIN_SERVICES = [
  { title: "Services & Guide", icon: "Ionicons", iconName: "apps", size: 28, route: "/services" },
  { title: "Food", icon: "MaterialCommunityIcons", iconName: "silverware-fork-knife", size: 28, route: "/foodtripind" },
  { title: "Students", icon: "MaterialCommunityIcons", iconName: "school", size: 30, route: "/studmain" },
  { title: "Emergency", icon: "Ionicons", iconName: "warning", size: 28, route: "/emergency" },
  { title: "Transport", icon: "MaterialIcons", iconName: "directions-bus", size: 28, route: "/transpo" },
  { title: "Business", icon: "FontAwesome", iconName: "building", size: 26, route: "/business" },
];