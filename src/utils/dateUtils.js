import { addDays, format, parse, isValid, differenceInCalendarDays } from 'date-fns';
import { es } from 'date-fns/locale';

export const parseExcelDate = (value) => {
    if (!value) return null;

    // Handle "Indefinido" explicitly
    if (typeof value === 'string' && value.toLowerCase().includes('indefinido')) {
        return 'INDEFINIDO';
    }

    // If it's a number (Excel serial date)
    if (typeof value === 'number') {
        // Excel base date is Dec 30, 1899
        const date = new Date(Math.round((value - 25569) * 86400 * 1000));
        return date;
    }

    // If it's a string, try to parse common formats
    if (typeof value === 'string') {
        // Try ISO
        let date = new Date(value);
        if (isValid(date)) return date;

        // Try DD/MM/YYYY
        date = parse(value, 'dd/MM/yyyy', new Date());
        if (isValid(date)) return date;

        // Try MM/DD/YYYY
        date = parse(value, 'MM/dd/yyyy', new Date());
        if (isValid(date)) return date;

        // Try YYYY-MM-DD
        date = parse(value, 'yyyy-MM-dd', new Date());
        if (isValid(date)) return date;
    }

    return null;
};

export const formatDate = (date) => {
    if (!date) return '';
    if (date === 'INDEFINIDO') return 'Indefinido';
    return format(date, 'dd MMM yyyy', { locale: es });
};

export const getDaysRemaining = (date) => {
    if (!date || date === 'INDEFINIDO') return 0;
    const today = new Date();
    return differenceInCalendarDays(date, today);
};

export const getStatusCategory = (days, dateValue) => {
    if (dateValue === 'INDEFINIDO') return 'indefinite';
    if (!dateValue) return 'no_date';

    if (days < 0) return 'expired';
    if (days <= 30) return 'critical';
    if (days <= 60) return 'urgent';
    if (days <= 90) return 'warning';
    return 'safe';
};

export const STATUS_CONFIG = {
    expired: {
        label: 'Vencido',
        color: 'text-red-500',
        bg: 'bg-red-600/20',
        border: 'border-red-500/50',
        glow: 'shadow-[0_0_20px_rgba(220,38,38,0.6)]',
        iconColor: '#dc2626'
    },
    critical: {
        label: 'Crítico (< 30 días)',
        color: 'text-rose-400',
        bg: 'bg-rose-500/10',
        border: 'border-rose-500/20',
        glow: 'shadow-[0_0_15px_rgba(244,63,94,0.3)]',
        iconColor: '#fb7185'
    },
    urgent: {
        label: 'Urgente (30-60 días)',
        color: 'text-orange-400',
        bg: 'bg-orange-500/10',
        border: 'border-orange-500/20',
        glow: 'shadow-[0_0_15px_rgba(249,115,22,0.3)]',
        iconColor: '#f97316'
    },
    warning: {
        label: 'Atención (61-90 días)',
        color: 'text-yellow-400',
        bg: 'bg-yellow-500/10',
        border: 'border-yellow-500/20',
        glow: 'shadow-[0_0_15px_rgba(234,179,8,0.3)]',
        iconColor: '#eab308'
    },
    safe: {
        label: 'Seguro (> 91 días)',
        color: 'text-emerald-400',
        bg: 'bg-emerald-500/10',
        border: 'border-emerald-500/20',
        glow: 'shadow-[0_0_15px_rgba(16,185,129,0.3)]',
        iconColor: '#10b981'
    },
    indefinite: {
        label: 'Indefinido',
        color: 'text-cyan-400',
        bg: 'bg-cyan-500/10',
        border: 'border-cyan-500/20',
        glow: 'shadow-[0_0_15px_rgba(34,211,238,0.3)]',
        iconColor: '#22d3ee'
    },
    no_date: {
        label: 'Sin Fecha',
        color: 'text-slate-400',
        bg: 'bg-slate-500/10',
        border: 'border-slate-500/20',
        glow: 'shadow-[0_0_15px_rgba(148,163,184,0.3)]',
        iconColor: '#94a3b8'
    }
};
