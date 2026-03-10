import React, { useMemo } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider, CssBaseline, useMediaQuery } from '@mui/material';
import { lightTheme, darkTheme } from './theme';
import { useUIStore } from '../store';
import AppLayout from '../components/layout/AppLayout';
import DashboardPage from '../pages/DashboardPage';
import OpportunitiesPage from '../pages/OpportunitiesPage';
import AccountsPage from '../pages/AccountsPage';
import ActivitiesPage from '../pages/ActivitiesPage';
import ContactsPage from '../pages/ContactsPage';
import LeadsPage from '../pages/LeadsPage';
import OrdersPage from '../pages/OrdersPage';
import ReportsPage from '../pages/ReportsPage';
import AdminPage from '../pages/AdminPage';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: { retry: 2, refetchOnWindowFocus: false },
    },
});

export default function App() {
    const themeMode = useUIStore((s) => s.themeMode);
    const systemPrefersDark = useMediaQuery('(prefers-color-scheme: dark)');

    const theme = useMemo(() => {
        if (themeMode === 'system') return systemPrefersDark ? darkTheme : lightTheme;
        return themeMode === 'dark' ? darkTheme : lightTheme;
    }, [themeMode, systemPrefersDark]);

    return (
        <QueryClientProvider client={queryClient}>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                <BrowserRouter>
                    <Routes>
                        <Route path="/" element={<AppLayout />}>
                            <Route index element={<Navigate to="/dashboard" replace />} />
                            <Route path="dashboard" element={<DashboardPage />} />
                            <Route path="opportunities" element={<OpportunitiesPage />} />
                            <Route path="accounts" element={<AccountsPage />} />
                            <Route path="contacts" element={<ContactsPage />} />
                            <Route path="leads" element={<LeadsPage />} />
                            <Route path="activities" element={<ActivitiesPage />} />
                            <Route path="orders" element={<OrdersPage />} />
                            <Route path="reports" element={<ReportsPage />} />
                            <Route path="admin" element={<AdminPage />} />
                        </Route>
                    </Routes>
                </BrowserRouter>
            </ThemeProvider>
        </QueryClientProvider>
    );
}

