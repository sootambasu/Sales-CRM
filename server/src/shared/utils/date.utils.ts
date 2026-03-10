export function now(): string {
    return new Date().toISOString();
}

export function daysBetween(dateA: string | Date, dateB: string | Date): number {
    const a = typeof dateA === 'string' ? new Date(dateA) : dateA;
    const b = typeof dateB === 'string' ? new Date(dateB) : dateB;
    const diffMs = Math.abs(b.getTime() - a.getTime());
    return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

export function isBeforeToday(date: string | Date): boolean {
    const d = typeof date === 'string' ? new Date(date) : date;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return d < today;
}

export function getQuarterLabel(date: Date = new Date()): string {
    const quarter = Math.ceil((date.getMonth() + 1) / 3);
    return `${date.getFullYear()}-Q${quarter}`;
}

export function daysAgo(days: number): Date {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d;
}

export function addMonths(dateStr: string, months: number): string {
    const d = new Date(dateStr);
    d.setMonth(d.getMonth() + months);
    return d.toISOString();
}

