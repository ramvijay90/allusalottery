export interface SavedGameItem {
  stateSlug: string;
  gameSlug: string;
  stateName: string;
  gameName: string;
  savedAt: string;
}

export interface SavedTicketItem {
  id: string;
  stateSlug: string;
  gameSlug: string;
  stateName: string;
  gameName: string;
  numbers: string[];
  powerBall?: string;
  savedAt: string;
}

const FAV_GAMES_KEY = 'allusa_fav_games_v1';
const SAVED_TICKETS_KEY = 'allusa_saved_tickets_v1';
export const SAVED_LOTTERY_EVENT = 'allusa-saved-updated';

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, val: T) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
    window.dispatchEvent(new CustomEvent(SAVED_LOTTERY_EVENT));
  } catch {
    // Ignore storage quota / private mode failures gracefully
  }
}

export function getSavedGames(): SavedGameItem[] {
  return readJson<SavedGameItem[]>(FAV_GAMES_KEY, []);
}

export function isGameSaved(stateSlug: string, gameSlug: string): boolean {
  return getSavedGames().some((g) => g.stateSlug === stateSlug && g.gameSlug === gameSlug);
}

export function toggleSavedGame(item: Omit<SavedGameItem, 'savedAt'>): boolean {
  const list = getSavedGames();
  const existsIdx = list.findIndex((g) => g.stateSlug === item.stateSlug && g.gameSlug === item.gameSlug);
  if (existsIdx >= 0) {
    list.splice(existsIdx, 1);
    writeJson(FAV_GAMES_KEY, list);
    return false;
  }
  const updated = [{ ...item, savedAt: new Date().toISOString() }, ...list].slice(0, 12);
  writeJson(FAV_GAMES_KEY, updated);
  return true;
}

export function getSavedTickets(): SavedTicketItem[] {
  return readJson<SavedTicketItem[]>(SAVED_TICKETS_KEY, []);
}

export function addSavedTicket(ticket: Omit<SavedTicketItem, 'id' | 'savedAt'>): SavedTicketItem[] {
  const list = getSavedTickets();
  const entry: SavedTicketItem = {
    ...ticket,
    id: `${ticket.stateSlug}-${ticket.gameSlug}-${Date.now()}`,
    savedAt: new Date().toISOString(),
  };
  const updated = [entry, ...list].slice(0, 8);
  writeJson(SAVED_TICKETS_KEY, updated);
  return updated;
}

export function removeSavedTicket(id: string): SavedTicketItem[] {
  const updated = getSavedTickets().filter((t) => t.id !== id);
  writeJson(SAVED_TICKETS_KEY, updated);
  return updated;
}
