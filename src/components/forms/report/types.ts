export type ReportingFor = "myself" | "someone-else" | "";

export type UrgencyLevel = "immediate" | "ongoing" | "past" | "";

export interface ReportFormData {
  reportingFor: ReportingFor;
  incidentTypes: string[];
  timeframe: string;
  location: string;
  narrative: string;
  ageRange: string;
  genderOfSurvivor: string;
  relationshipToConcern: string;
  supportNeeded: string[];
  urgency: UrgencyLevel;
  consent: boolean;
}

export const initialReportData: ReportFormData = {
  reportingFor: "",
  incidentTypes: [],
  timeframe: "",
  location: "",
  narrative: "",
  ageRange: "",
  genderOfSurvivor: "",
  relationshipToConcern: "",
  supportNeeded: [],
  urgency: "",
  consent: false,
};

export const incidentTypeOptions = [
  {
    value: "physical",
    label: "Physical violence",
    hint: "Hitting, beating, or any physical harm.",
  },
  {
    value: "sexual",
    label: "Sexual violence",
    hint: "Any non consensual sexual act or contact.",
  },
  {
    value: "emotional",
    label: "Emotional or psychological abuse",
    hint: "Threats, humiliation, isolation, or control.",
  },
  {
    value: "economic",
    label: "Economic abuse",
    hint: "Denial of money, work, or property rights.",
  },
  {
    value: "child-protection",
    label: "A child protection concern",
    hint: "You are reporting on behalf of a minor.",
  },
  {
    value: "other",
    label: "Something else",
    hint: "Not sure it fits a category. That is fine.",
  },
];

export const timeframeOptions = [
  { value: "today", label: "Today" },
  { value: "this-week", label: "This week" },
  { value: "this-month", label: "This month" },
  { value: "longer-ago", label: "Longer ago" },
  { value: "ongoing", label: "It is ongoing" },
  { value: "prefer-not-to-say", label: "Prefer not to say" },
];

export const ageRangeOptions = [
  { value: "under-12", label: "Under 12" },
  { value: "13-17", label: "13 to 17" },
  { value: "18-25", label: "18 to 25" },
  { value: "26-40", label: "26 to 40" },
  { value: "41-plus", label: "41 or older" },
  { value: "prefer-not-to-say", label: "Prefer not to say" },
];

export const genderOptions = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "non-binary", label: "Non binary" },
  { value: "prefer-not-to-say", label: "Prefer not to say" },
];

export const relationshipOptions = [
  { value: "spouse-partner", label: "Spouse or partner" },
  { value: "family-member", label: "Family member" },
  { value: "acquaintance", label: "Acquaintance or neighbor" },
  { value: "stranger", label: "Stranger" },
  { value: "unsure", label: "Not sure or prefer not to say" },
];

export const supportOptions = [
  { value: "medical", label: "Medical care" },
  { value: "legal", label: "Legal support" },
  { value: "psychosocial", label: "Counseling" },
  { value: "shelter", label: "Safe shelter" },
  { value: "none", label: "Nothing right now, just filing this report" },
];

export const urgencyOptions: {
  value: UrgencyLevel;
  label: string;
  body: string;
}[] = [
  {
    value: "immediate",
    label: "I am in immediate danger",
    body: "Please call the emergency line below right now, this form is reviewed but it is not monitored in real time.",
  },
  {
    value: "ongoing",
    label: "This is an ongoing concern",
    body: "Not an emergency right now, but it is continuing.",
  },
  {
    value: "past",
    label: "This already happened and has stopped",
    body: "You want it on record or want to be connected to support.",
  },
];
