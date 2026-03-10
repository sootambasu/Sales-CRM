import React from 'react';
import {
    Box, Typography, Card, CardContent, Grid, useTheme, alpha, Switch,
    FormControlLabel, Divider, Chip, Avatar
} from '@mui/material';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import SecurityIcon from '@mui/icons-material/Security';
import StorageIcon from '@mui/icons-material/Storage';
import PaletteIcon from '@mui/icons-material/Palette';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import AutoModeIcon from '@mui/icons-material/AutoMode';
import { useUIStore, useAuthStore } from '../store';

function SettingCard({ title, description, icon, children }: {
    title: string; description: string; icon: React.ReactNode; children: React.ReactNode;
}) {
    const theme = useTheme();
    return (
        <Card>
            <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                    <Box sx={{
                        width: 44, height: 44, borderRadius: '12px',
                        bgcolor: alpha(theme.palette.primary.main, 0.08),
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: theme.palette.primary.main,
                    }}>
                        {icon}
                    </Box>
                    <Box>
                        <Typography variant="h6" sx={{ fontSize: '0.95rem', fontWeight: 700 }}>{title}</Typography>
                        <Typography variant="body2" color="text.secondary">{description}</Typography>
                    </Box>
                </Box>
                <Divider sx={{ my: 2 }} />
                {children}
            </CardContent>
        </Card>
    );
}

export default function AdminPage() {
    const theme = useTheme();
    const user = useAuthStore(s => s.user);
    const themeMode = useUIStore(s => s.themeMode);
    const setThemeMode = useUIStore(s => s.setThemeMode);

    return (
        <Box>
            <Box sx={{ mb: 3 }}>
                <Typography variant="h2">Admin & Settings</Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
                    System configuration, security, and preferences
                </Typography>
            </Box>

            <Grid container spacing={2.5}>
                {/* User Profile */}
                <Grid item xs={12} md={6}>
                    <SettingCard title="Current User" description="Your session details" icon={<SecurityIcon />}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                            <Avatar sx={{
                                width: 48, height: 48,
                                background: 'linear-gradient(135deg, #2563EB, #E6007E)',
                                fontWeight: 700, fontSize: '1.1rem',
                            }}>
                                {user?.displayName?.charAt(0) || 'U'}
                            </Avatar>
                            <Box>
                                <Typography fontWeight={700}>{user?.displayName || 'Dev User'}</Typography>
                                <Typography variant="body2" color="text.secondary">{user?.email || 'dev@salesiq360.com'}</Typography>
                            </Box>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                            <Chip label={`Role: ${user?.role || 'Admin'}`} size="small" color="primary" variant="outlined" />
                            <Chip label={`ID: ${user?.id?.slice(0, 8) || '00000000'}...`} size="small" variant="outlined" />
                        </Box>
                    </SettingCard>
                </Grid>

                {/* Theme Preferences */}
                <Grid item xs={12} md={6}>
                    <SettingCard title="Appearance" description="Theme and display preferences" icon={<PaletteIcon />}>
                        <Typography variant="body2" fontWeight={600} sx={{ mb: 1.5 }}>Theme Mode</Typography>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                            {([
                                { mode: 'light' as const, icon: <LightModeIcon />, label: 'Light' },
                                { mode: 'dark' as const, icon: <DarkModeIcon />, label: 'Dark' },
                                { mode: 'system' as const, icon: <AutoModeIcon />, label: 'Auto' }
                            ]).map(({ mode, icon, label }) => (
                                <Card
                                    key={mode}
                                    onClick={() => setThemeMode(mode)}
                                    sx={{
                                        flex: 1, cursor: 'pointer', textAlign: 'center', p: 2,
                                        border: `2px solid ${themeMode === mode ? theme.palette.primary.main : theme.palette.divider}`,
                                        bgcolor: themeMode === mode ? alpha(theme.palette.primary.main, 0.04) : 'transparent',
                                        transition: 'all 0.2s ease',
                                        '&:hover': { borderColor: theme.palette.primary.main },
                                    }}
                                >
                                    <Box sx={{ color: themeMode === mode ? theme.palette.primary.main : theme.palette.text.secondary, mb: 0.5 }}>
                                        {icon}
                                    </Box>
                                    <Typography variant="body2" fontWeight={themeMode === mode ? 700 : 500}>{label}</Typography>
                                </Card>
                            ))}
                        </Box>
                    </SettingCard>
                </Grid>

                {/* System Info */}
                <Grid item xs={12} md={6}>
                    <SettingCard title="System Information" description="Platform details" icon={<StorageIcon />}>
                        {[
                            { label: 'Platform', value: 'SALES IQ 360' },
                            { label: 'Backend', value: 'Node.js + Express + TypeScript' },
                            { label: 'Data Layer', value: 'SharePoint Lists (In-Memory Mock)' },
                            { label: 'Authentication', value: 'Azure AD (User-Delegated)' },
                            { label: 'Version', value: '0.1.0-alpha' },
                        ].map(item => (
                            <Box key={item.label} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.75 }}>
                                <Typography variant="body2" color="text.secondary">{item.label}</Typography>
                                <Typography variant="body2" fontWeight={600}>{item.value}</Typography>
                            </Box>
                        ))}
                    </SettingCard>
                </Grid>

                {/* Roles & Permissions */}
                <Grid item xs={12} md={6}>
                    <SettingCard title="Roles & Permissions" description="RBAC configuration" icon={<AdminPanelSettingsIcon />}>
                        {[
                            { role: 'Admin', desc: 'Full access, system configuration, user management', color: '#EF4444' },
                            { role: 'Manager', desc: 'Team oversight, reporting, approvals', color: '#F59E0B' },
                            { role: 'Rep', desc: 'CRUD on deals, accounts, activities', color: '#2563EB' },
                            { role: 'Viewer', desc: 'Read-only access to dashboards and reports', color: '#10B981' },
                        ].map(r => (
                            <Box key={r.role} sx={{
                                display: 'flex', alignItems: 'center', gap: 1.5, py: 1,
                                borderBottom: `1px solid ${theme.palette.divider}`,
                                '&:last-child': { borderBottom: 'none' },
                            }}>
                                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: r.color, flexShrink: 0 }} />
                                <Box sx={{ flex: 1 }}>
                                    <Typography variant="body2" fontWeight={700}>{r.role}</Typography>
                                    <Typography variant="caption" color="text.secondary">{r.desc}</Typography>
                                </Box>
                            </Box>
                        ))}
                    </SettingCard>
                </Grid>
            </Grid>
        </Box>
    );
}
