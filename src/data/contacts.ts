import type { Contact } from "../types/content";

/** Contacts published while the profile cannot be read, in the order they are listed. */
export const fallbackContacts: readonly Contact[] = [
  { id: "github", name: "GitHub", url: "https://github.com/hector-ae21", icon: "github" },
  {
    id: "linkedin",
    name: "LinkedIn",
    url: "https://www.linkedin.com/in/hector-arrechea/",
    icon: "linkedin",
  },
  { id: "orcid", name: "ORCID", url: "https://orcid.org/0009-0008-0090-3927", icon: "orcid" },
  { id: "npm", name: "npm", url: "https://www.npmjs.com/~hector21", icon: "npm" },
  { id: "kofi", name: "Ko-fi", url: "https://ko-fi.com/hectorae21", icon: "kofi" },
];
