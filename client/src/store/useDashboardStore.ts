import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface DashboardSettings {
    showKpis: boolean;
    showRevenueChart: boolean;
    showFunnelChart: boolean;
    showRecentActivities: boolean;
    showHighRiskOpps: boolean;
    customWidgets: {
        id: string;
        title: string;
        color: string;
        value: string;
        displayType?: 'Metric' | 'BarChart' | 'LineChart' | 'List';
        mockData?: any[];
        logic?: { entity: string; aggregation: string; field: string; };
    }[];
    toggleWidget: (widget: keyof Omit<DashboardSettings, 'toggleWidget' | 'addCustomWidget' | 'removeCustomWidget'>) => void;
    addCustomWidget: (widget: DashboardSettings['customWidgets'][0]) => void;
    removeCustomWidget: (id: string) => void;
    resetDefaults: () => void;
}

const defaultSettings = {
    showKpis: true,
    showRevenueChart: true,
    showFunnelChart: true,
    showRecentActivities: true,
    showHighRiskOpps: true,
    customWidgets: [],
};

export const useDashboardStore = create<DashboardSettings>()(
    persist(
        (set) => ({
            ...defaultSettings,
            toggleWidget: (widget) => set((state) => ({ [widget]: !state[widget as keyof typeof defaultSettings] })),
            addCustomWidget: (widget) => set((state) => ({ customWidgets: [...state.customWidgets, widget] })),
            removeCustomWidget: (id) => set((state) => ({ customWidgets: state.customWidgets.filter(w => w.id !== id) })),
            resetDefaults: () => set(defaultSettings),
        }),
        {
            name: 'siq-dashboard-settings',
        }
    )
);
