const WEEKDAY_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface DrawScheduleRule {
  days: number[]; // 0=Sun..6=Sat in America/New_York
  timeLabel: string;
}

const MAJOR_SCHEDULES: Record<string, DrawScheduleRule> = {
  powerball: { days: [1, 3, 6], timeLabel: '10:59 PM ET' },
  'mega-millions': { days: [2, 5], timeLabel: '11:00 PM ET' },
  'lotto-max': { days: [2, 5], timeLabel: '10:30 PM ET' },
  'canada-lotto-6-49': { days: [3, 6], timeLabel: '10:30 PM ET' },
  'lotto-america': { days: [1, 3, 6], timeLabel: '10:15 PM CT' },
  'millionaire-for-life': { days: [0, 1, 2, 3, 4, 5, 6], timeLabel: '11:15 PM ET' },
};

export function getEasternTimeParts(now: Date = new Date()): {
  dayIndex: number;
  minutesSinceMidnight: number;
  isoDateEt: string;
} {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    weekday: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = fmt.formatToParts(now);
  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value;
  }
  const hour = parseInt(map.hour || '0', 10) % 24;
  const minute = parseInt(map.minute || '0', 10);
  const dayIndex = WEEKDAY_INDEX[map.weekday || 'Sun'] ?? 0;
  return {
    dayIndex,
    minutesSinceMidnight: hour * 60 + minute,
    isoDateEt: `${map.year}-${map.month}-${map.day}`,
  };
}

/** Returns an accurate, non-hardcoded draw status label for top hero cards. */
export function getNextDrawBadge(gameSlug: string, now: Date = new Date()): string {
  const rule = MAJOR_SCHEDULES[gameSlug.toLowerCase()];
  if (!rule) return 'Official Draw';

  const { dayIndex } = getEasternTimeParts(now);
  if (rule.days.includes(dayIndex)) {
    return `Draws Tonight • ${rule.timeLabel}`;
  }

  for (let offset = 1; offset <= 7; offset++) {
    const candidate = (dayIndex + offset) % 7;
    if (rule.days.includes(candidate)) {
      const label = offset === 1 ? 'Tomorrow' : WEEKDAY_SHORT[candidate];
      return `Next: ${label} • ${rule.timeLabel}`;
    }
  }
  return rule.timeLabel;
}

/**
 * Checks whether current US Eastern clock falls inside active daily draw windows
 * (Midday Pick 3/4, Evening Pick 3/4, Nightly Powerball/Mega Millions/Lotto Max).
 */
export function getLiveDrawWindowStatus(now: Date = new Date()): {
  active: boolean;
  windowName: string;
} {
  const { minutesSinceMidnight } = getEasternTimeParts(now);

  // Midday draws: 12:30 PM – 2:30 PM ET
  if (minutesSinceMidnight >= 12 * 60 + 30 && minutesSinceMidnight <= 14 * 60 + 30) {
    return { active: true, windowName: 'Midday State Draws Window (ET)' };
  }
  // East/Central Evening draws: 6:50 PM – 8:20 PM ET
  if (minutesSinceMidnight >= 18 * 60 + 50 && minutesSinceMidnight <= 20 * 60 + 20) {
    return { active: true, windowName: 'Evening State Draws Window (ET)' };
  }
  // Nightly Multi-State & West Coast draws: 10:25 PM – 11:55 PM ET
  if (minutesSinceMidnight >= 22 * 60 + 25 && minutesSinceMidnight <= 23 * 60 + 55) {
    return { active: true, windowName: 'Nightly Jackpot Draws Window (ET)' };
  }
  return { active: false, windowName: 'Automated 10-Min Global Sync Active' };
}
