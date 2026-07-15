export type ServiceCategory = "medical" | "legal" | "psychosocial" | "shelter";

export interface AssistanceEntry {
  id: string;
  name: string;
  category: ServiceCategory;
  region: string;
  description: string;
  hours: string;
  contact: string;
  walkInAllowed: boolean;
}

export const categoryLabels: Record<ServiceCategory, string> = {
  medical: "Medical",
  legal: "Legal",
  psychosocial: "Counseling",
  shelter: "Shelter",
};

export const regions = [
  "All regions",
  "Western Area Urban",
  "Western Area Rural",
  "Bo",
  "Kenema",
  "Makeni",
];

export const assistanceEntries: AssistanceEntry[] = [
  {
    id: "med-1",
    name: "Freetown Community Health Clinic",
    category: "medical",
    region: "Western Area Urban",
    description: "Confidential examination, treatment, and documentation for survivors.",
    hours: "Open daily, 24 hours",
    contact: "Reachable through your case officer or by walk in",
    walkInAllowed: true,
  },
  {
    id: "med-2",
    name: "Bo Regional Referral Hospital, GBV Unit",
    category: "medical",
    region: "Bo",
    description: "A dedicated unit for GBV related medical care and follow up.",
    hours: "Monday to Saturday, 8am to 6pm, emergencies any time",
    contact: "Reachable through your case officer",
    walkInAllowed: true,
  },
  {
    id: "legal-1",
    name: "Sierra Leone Legal Aid Board, Freetown Office",
    category: "legal",
    region: "Western Area Urban",
    description: "Free legal representation and guidance on reporting options.",
    hours: "Monday to Friday, 9am to 5pm",
    contact: "By appointment through your case officer",
    walkInAllowed: false,
  },
  {
    id: "legal-2",
    name: "Makeni Community Legal Clinic",
    category: "legal",
    region: "Makeni",
    description: "Plain language legal guidance, no cost, no obligation to pursue a case.",
    hours: "Tuesday and Thursday, 10am to 4pm",
    contact: "By appointment through your case officer",
    walkInAllowed: false,
  },
  {
    id: "psy-1",
    name: "Safe Path Counseling Network",
    category: "psychosocial",
    region: "Western Area Urban",
    description: "Individual and group counseling with trauma informed practitioners.",
    hours: "Monday to Saturday, 9am to 7pm",
    contact: "Scheduled through your case officer",
    walkInAllowed: false,
  },
  {
    id: "psy-2",
    name: "Kenema Family Support Center",
    category: "psychosocial",
    region: "Kenema",
    description: "Counseling for survivors and family members, including child focused care.",
    hours: "Monday to Friday, 8am to 5pm",
    contact: "Scheduled through your case officer",
    walkInAllowed: true,
  },
  {
    id: "shelter-1",
    name: "Freetown Emergency Shelter",
    category: "shelter",
    region: "Western Area Urban",
    description: "Short term, secure housing with same day placement in urgent cases.",
    hours: "Open 24 hours",
    contact: "Placement coordinated through your case officer only",
    walkInAllowed: false,
  },
  {
    id: "shelter-2",
    name: "Bo Transitional Housing Program",
    category: "shelter",
    region: "Bo",
    description: "Longer term transitional housing with case management support.",
    hours: "Open 24 hours",
    contact: "Placement coordinated through your case officer only",
    walkInAllowed: false,
  },
];
