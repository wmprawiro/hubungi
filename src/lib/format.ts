export function toTelHref(phone: string): string {
  return `tel:${phone.replace(/[^0-9+]/g, '')}`;
}

export function toWhatsAppHref(number: string): string {
  return `https://wa.me/${number.replace(/[^0-9]/g, '')}`;
}

export function toShareHref(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function formatWhatsAppDisplay(number: string): string {
  const local = number.startsWith('62') ? `0${number.slice(2)}` : number;
  if (local.length === 11 || local.length === 12) {
    return `${local.slice(0, 4)}-${local.slice(4, 8)}-${local.slice(8)}`;
  }
  return local;
}

export function formatDateId(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

/** "Bank Central Asia (BCA)" -> "Bank Central Asia" */
export function stripParenthetical(name: string): string {
  return name.replace(/\s*\(.*?\)\s*/g, ' ').trim();
}

export function getMonogram(name: string): string {
  const words = stripParenthetical(name).split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}
