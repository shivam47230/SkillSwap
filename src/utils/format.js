export function formatDateTime(ms) {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ms));
}

export function formatShortDate(ms) {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(ms));
}

export function formatTimeOnly(ms) {
  return new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ms));
}

export function formatRelativeHint(ms, nowMs = Date.now()) {
  const diffMin = Math.round((ms - nowMs) / 60000);
  if (diffMin < 0) {
    const absMin = Math.abs(diffMin);
    if (absMin < 60) return `Started ${absMin}m ago`;
    const absHrs = Math.round(absMin / 60);
    if (absHrs < 24) return `${absHrs}h ago`;
    return `${Math.round(absHrs / 24)}d ago`;
  }
  if (diffMin < 60) return `In ${diffMin}m`;
  const hrs = diffMin / 60;
  if (hrs < 24) return `In ${hrs % 1 === 0 ? hrs : hrs.toFixed(1)}h`;
  const days = Math.round(hrs / 24);
  return `In ${days}d`;
}

export function toLocalDateTimeInputValue(ms) {
  const d = new Date(ms);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
