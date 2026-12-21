import type { access as zhAccess } from "../zh/access.ts";

export const access = {
  external: "External clients",
  internal: "Built-in agents",
  sidebar: "Sidebar",
  background: "Automations",
  internalMode: "Run mode",
  externalStatus: "External service · {status}",
  omniSidebar:
    "Ask first prompts before reading other data, making changes or sending mail. Automatic performs these actions directly. Both modes require confirmation in Settings to create or edit automations.",
  omniBackground:
    "Can read the triggering email, ask for missing details and preview a reply. Tasks pause when they need your input.",
  cliEngines: "Local agents connected through MCP",
  internalInfo:
    "Built-in MCP sessions get temporary access to all accounts in the unlocked workspace. Access ends with the turn or when you lock or switch workspaces. These tools remain available while external access is paused.",
  backgroundInfo:
    "Background tasks can read data, organize messages, set reply reminders, create and edit drafts, update events and to-dos, and request sending. Navigation, highlighting, opening the composer, draft deletion, cancellation, proposing new or edited automations, and changing workspace rules or settings require an interactive session.",
  internalPolicy: "Approval for every send · Verification codes masked",
  directory: "Available permissions",
  directoryHint:
    "Review what you can grant here. Each key above shows its own access.",
  protocol: "Protocol",
  scopeCount: "{count, plural, one {# permission} other {# permissions}}",
  toolCount: "{count, plural, one {# endpoint} other {# endpoints}}",
  details: "Show endpoints and actions",
  preview: "Selected access",
  search: "Search permissions, endpoints or actions",
  empty: "No matching permissions or endpoints",
  unavailable: "The endpoint catalog could not be loaded. Try again.",
  needAll: "Requires all regular accounts",
  requires: "Also requires “{name}”",
  missing: "Unavailable until you enable “{name}”",
  internalOnly: "Built-in only",
  direct: "Controlled direct send",
  send: "Sending and delivery",
  directDetail:
    "Queue drafts directly, up to {limit} per hour. The undo window lasts at least 10 seconds.",
  sendDetail:
    "Request desktop approval for a draft. Approve within 10 minutes to queue it with at least 10 seconds to undo.",
  sendHint:
    "Requires a draft and a regular account that can send. Send drafts with local file attachments in the composer.",
  draftHint: "Creating or editing drafts requires Manage drafts.",
  metaOnly:
    "Search by subject, sender and other metadata. Results include an attachment indicator.",
  metaBody:
    "Search message metadata and body text. Results include text snippets.",
  metaHint: "Body access also enables full-text search and snippets.",
  thread:
    "Read thread text, participants and regular attachment names, IDs, types and sizes by message or thread ID. Opening files requires attachment access.",
  apiThread:
    "Read plain text and participants by message or thread ID. Verification codes are masked.",
  apiAccounts: "List authorized accounts, providers and sending modes.",
  attachmentExternal:
    "Download and read documents, inline images and original files in chunks. Sensitive attachments stay protected even when verification codes are visible.",
  apiHint:
    "The HTTP API is read-only. Use a separate API key. Verification codes are masked.",
  ui: "Workspace context and controls",
  business: "Read workspace business data",
  internalBody: "Read threads and individual messages",
  internalBusiness: "Read business data, conversations and linked mailboxes",
  externalBusiness:
    "Read rules, labels, automations and run history, sync progress and queue, vacation reply history and workspace preferences.",
  businessExtra:
    "Account, reminder and message links, folders and smart filing, contacts, enterprise directory and blocklists, and calendar and to-dos each require their matching read permission.",
  businessMeta:
    "View account identities, reply reminders, participants, label links and rule hits.",
  businessFolders:
    "View remote folder counts, IMAP folder trees, smart filing and sync progress.",
  businessContacts:
    "View full contacts, groups, aliases, enterprise directory and blocklists.",
  businessCalendar: "Page through all events and to-dos.",
  internalBusinessDetail:
    "Read rules, labels, contacts, enterprise directory, calendar, to-dos, reply reminders, IMAP folders, smart filing, automations, sync state, drafts, outbox, agent history, saved AI results and translations.",
  otpEnabled: "Can read verification and password-reset codes",
  scopeAll: "All regular accounts, including future accounts",
  missingAccount:
    "{count, plural, one {# selected account is unavailable} other {# selected accounts are unavailable}}",
  noTools: "No endpoints available with these grants",
  serviceScope:
    "These controls apply to external clients. Built-in agents get access per task.",
  filterLabel: "Permissions and endpoints",
  quickHelp: "Attachments and unmasked codes require message body access.",
  selectCurrent: "Select all current accounts",
  clearCurrent: "Clear selection",
  selectMatches: "Select all matches",
  clearMatches: "Deselect matches",
  accountLimit: "Select up to 256 individual accounts.",
  restoreQuick: "Restore defaults",
  quickOtp: "Read verification and password-reset codes",
  otpDetail:
    "Allows access to verification and password-reset codes. High-risk phishing, private keys, spam and trash remain protected.",
  workspaceRead:
    "Read the current screen, selected contact and date. Also see the subject and sender of eligible selected mail.",
  calendarExternal:
    "Read events, attendees, meeting links and conflicts for authorized accounts, up to 62 days per query.",
  automationDetail:
    "Propose a schedule or mail trigger. Once you enable it in Settings → Automations, the built-in agent runs it with background permissions.",
  externalPaused: "External access is offline. Saved grants are shown below.",
  permManageMail: "Organize mail, labels, and reminders",
  permManageSettings: "Manage rules, contacts, and workspace settings",
} satisfies typeof zhAccess;
