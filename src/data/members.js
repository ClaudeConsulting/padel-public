import config from "../../config/group.json";

const withGhost = (m, isGhost) => ({ ...m, isGhost });

export const MEMBERS = (config.members || []).map(m => withGhost(m, false));
export const GHOSTS = (config.ghosts || []).map(m => withGhost(m, true));
export const ALL = [...MEMBERS, ...GHOSTS];

export const BOOKING_URL = config.booking?.url || "";
export const BOOKING_LABEL = config.booking?.label || "Book your court";
export const APP_TITLE = config.title || "Padel Squad";
export const WHATSAPP_TEMPLATES = config.whatsapp || {};
