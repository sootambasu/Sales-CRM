import { createTheme } from '@mui/material/styles';

// QBA Brand Colors from logo
const QBA_BLUE = '#2563EB';
const QBA_MAGENTA = '#E6007E';
const QBA_DARK = '#1A1A2E';
const QBA_LIGHT_BG = '#F8F9FB';

export const lightTheme = createTheme({
    palette: {
        mode: 'light',
        primary: {
            main: QBA_BLUE,
            light: '#60A5FA',
            dark: '#1D4ED8',
            contrastText: '#FFFFFF',
        },
        secondary: {
            main: QBA_MAGENTA,
            light: '#FF4DA6',
            dark: '#C20067',
            contrastText: '#FFFFFF',
        },
        background: {
            default: QBA_LIGHT_BG,
            paper: '#FFFFFF',
        },
        text: {
            primary: QBA_DARK,
            secondary: '#64748B',
        },
        success: { main: '#10B981', light: '#D1FAE5' },
        warning: { main: '#F59E0B', light: '#FEF3C7' },
        error: { main: '#EF4444', light: '#FEE2E2' },
        info: { main: QBA_BLUE, light: '#DBEAFE' },
        divider: '#E2E8F0',
    },
    typography: {
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        h1: { fontWeight: 800, fontSize: '2rem', letterSpacing: '-0.025em' },
        h2: { fontWeight: 700, fontSize: '1.5rem', letterSpacing: '-0.02em' },
        h3: { fontWeight: 600, fontSize: '1.25rem' },
        h4: { fontWeight: 600, fontSize: '1.125rem' },
        h5: { fontWeight: 600, fontSize: '1rem' },
        h6: { fontWeight: 600, fontSize: '0.875rem' },
        body1: { fontSize: '0.875rem', lineHeight: 1.6 },
        body2: { fontSize: '0.8125rem', lineHeight: 1.5 },
        button: { fontWeight: 600, textTransform: 'none' as const, letterSpacing: '0.01em' },
    },
    shape: { borderRadius: 12 },
    shadows: [
        'none',
        '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06)',
        '0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -2px rgba(0,0,0,0.05)',
        '0 10px 15px -3px rgba(0,0,0,0.05), 0 4px 6px -4px rgba(0,0,0,0.05)',
        '0 20px 25px -5px rgba(0,0,0,0.05), 0 8px 10px -6px rgba(0,0,0,0.05)',
        ...Array(20).fill('0 25px 50px -12px rgba(0,0,0,0.08)'),
    ] as any,
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 10,
                    padding: '8px 20px',
                    boxShadow: 'none',
                    '&:hover': { boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)' },
                },
                containedPrimary: {
                    background: `linear-gradient(135deg, ${QBA_BLUE} 0%, #3B82F6 100%)`,
                },
                containedSecondary: {
                    background: `linear-gradient(135deg, ${QBA_MAGENTA} 0%, #FF4DA6 100%)`,
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: 16,
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                    transition: 'box-shadow 0.3s ease, transform 0.2s ease',
                    '&:hover': {
                        boxShadow: '0 8px 25px rgba(37, 99, 235, 0.1)',
                        transform: 'translateY(-1px)',
                    },
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: { fontWeight: 600, fontSize: '0.75rem' },
            },
        },
        MuiTableHead: {
            styleOverrides: {
                root: {
                    '& .MuiTableCell-head': {
                        fontWeight: 700,
                        fontSize: '0.75rem',
                        textTransform: 'uppercase' as const,
                        letterSpacing: '0.05em',
                        color: '#64748B',
                        borderBottom: '2px solid #E2E8F0',
                    },
                },
            },
        },
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    borderRight: 'none',
                    boxShadow: '2px 0 8px rgba(0,0,0,0.05)',
                },
            },
        },
    },
});

export const darkTheme = createTheme({
    ...lightTheme,
    palette: {
        mode: 'dark',
        primary: {
            main: '#60A5FA',
            light: '#93C5FD',
            dark: QBA_BLUE,
            contrastText: '#FFFFFF',
        },
        secondary: {
            main: '#FF4DA6',
            light: '#FF80C0',
            dark: QBA_MAGENTA,
            contrastText: '#FFFFFF',
        },
        background: {
            default: '#0F172A',
            paper: '#1E293B',
        },
        text: {
            primary: '#F1F5F9',
            secondary: '#94A3B8',
        },
        divider: '#334155',
        success: { main: '#34D399', light: '#064E3B' },
        warning: { main: '#FBBF24', light: '#78350F' },
        error: { main: '#F87171', light: '#7F1D1D' },
    },
});
