export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
}

export function formatDate(dateString: string): string {
  try {
    const d = new Date(dateString);
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }).format(d);
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateString: string): string {
  try {
    const d = new Date(dateString);
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).format(d);
  } catch {
    return dateString;
  }
}

export function formatSqFt(area: number): string {
  return `${area.toFixed(1)} sq.ft`;
}

export function getStatusBadgeClass(status: string): string {
  switch (status) {
    case 'placed':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'confirmed':
      return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    case 'printing':
      return 'bg-amber-100 text-amber-800 border-amber-200 animate-pulse';
    case 'dispatched':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'delivered':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'cancelled':
      return 'bg-rose-100 text-rose-800 border-rose-200';
    default:
      return 'bg-slate-100 text-slate-800 border-slate-200';
  }
}

export function getStatusLabel(status: string): string {
  switch (status) {
    case 'placed':
      return 'Placed';
    case 'confirmed':
      return 'Confirmed';
    case 'printing':
      return 'In Printing Queue';
    case 'dispatched':
      return 'Dispatched / Out';
    case 'delivered':
      return 'Delivered / Picked Up';
    case 'cancelled':
      return 'Cancelled';
    default:
      return status;
  }
}
