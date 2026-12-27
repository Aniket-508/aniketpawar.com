export const CONTACT_INTRO =
  "I’m Aniket Pawar, a frontend engineer based in Mumbai, India. You can reach me here about a role, a design system, or a project you’re building with React, Next.js or shadcn/ui.";

export const CONTACT_DETAILS = [
  "For a project, tell me what you’re building, who will use it and where you need help. A link to a public demo or a short brief gives me a good starting point. For a role, include the team, the location or time zone and the kind of work I’d be doing.",
  "If you’ve found a problem in one of my open-source projects, include the project name, the version you’re using and the steps to reproduce it. A small example of what you expected to happen helps me investigate.",
];

export const PRIVACY_INTRO =
  "I’m Aniket Pawar. This page explains how my portfolio handles messages, guestbook entries and information about your visit.";

export const PRIVACY_SECTIONS = [
  {
    body: "The public API counts requests by IP address in server memory to enforce rate limits. The server resets these counters when a new one-minute window starts. Search terms appear in the request URL and may be visible in browser history or server logs.",
    title: "API requests",
  },
  {
    body: "The contact form sends your name, email address and message to FormSubmit, which forwards them to my inbox so I can reply. You can also email me directly. If you book a call, Cal.com handles the contact details and meeting time you enter there.",
    title: "Messages and calls",
  },
  {
    body: "When the guestbook is enabled, you can sign in with GitHub. The site uses your GitHub ID, username, name, profile image and email address to set up your account. A session cookie keeps you signed in. Your message, display name or username, posting time and any signature you share are public. Uploaded signature images are stored in public Vercel Blob storage and can appear on the signature wall.",
    title: "Guestbook and signatures",
  },
  {
    body: "Your browser stores preferences such as theme and sound settings. Session storage remembers whether the homepage introduction has played. When enabled, Microsoft Clarity collects information about visits, clicks and scrolling and can record sessions to help me understand how people use the site.",
    title: "Preferences and analytics",
  },
];

export const PRIVACY_CONTACT =
  "To ask about your information or request removal of a guestbook entry or signature, email me with your GitHub username and a link to the entry.";
