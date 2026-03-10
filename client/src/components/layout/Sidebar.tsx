import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    List, ListItem, ListItemButton, ListItemIcon, ListItemText,
    Box, Typography, useTheme, alpha
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import BusinessIcon from '@mui/icons-material/Business';
import PeopleIcon from '@mui/icons-material/People';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import EventNoteIcon from '@mui/icons-material/EventNote';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import AssessmentIcon from '@mui/icons-material/Assessment';

interface NavItem {
    label: string;
    path: string;
    icon: React.ReactNode;
    badge?: number;
}

const navItems: NavItem[] = [
    { label: 'Dashboard', path: '/dashboard', icon: <DashboardIcon /> },
    { label: 'Opportunities', path: '/opportunities', icon: <TrendingUpIcon /> },
    { label: 'Accounts', path: '/accounts', icon: <BusinessIcon /> },
    { label: 'Contacts', path: '/contacts', icon: <PeopleIcon /> },
    { label: 'Leads', path: '/leads', icon: <PersonAddIcon /> },
    { label: 'Activities', path: '/activities', icon: <EventNoteIcon /> },
    { label: 'Orders', path: '/orders', icon: <ReceiptLongIcon /> },
    { label: 'Reports', path: '/reports', icon: <AssessmentIcon /> },
    { label: 'Admin', path: '/admin', icon: <AdminPanelSettingsIcon /> },
];

interface SidebarProps {
    collapsed: boolean;
}

export default function Sidebar({ collapsed }: SidebarProps) {
    const theme = useTheme();
    const location = useLocation();
    const navigate = useNavigate();

    return (
        <Box sx={{ py: 1.5, flex: 1, overflowY: 'auto' }}>
            {!collapsed && (
                <Typography variant="body2" sx={{
                    px: 2.5, mb: 1, fontWeight: 600, fontSize: '0.7rem',
                    textTransform: 'uppercase', letterSpacing: '0.08em',
                    color: theme.palette.text.secondary,
                }}>
                    Navigation
                </Typography>
            )}
            <List disablePadding>
                {navItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <ListItem key={item.path} disablePadding sx={{ px: 1, mb: 0.25 }}>
                            <ListItemButton
                                onClick={() => navigate(item.path)}
                                sx={{
                                    borderRadius: '10px',
                                    minHeight: 44,
                                    justifyContent: collapsed ? 'center' : 'flex-start',
                                    px: collapsed ? 1.5 : 2,
                                    bgcolor: isActive ? alpha(theme.palette.primary.main, 0.08) : 'transparent',
                                    color: isActive ? theme.palette.primary.main : theme.palette.text.primary,
                                    '&:hover': {
                                        bgcolor: isActive
                                            ? alpha(theme.palette.primary.main, 0.12)
                                            : alpha(theme.palette.primary.main, 0.04),
                                    },
                                    transition: 'all 0.2s ease',
                                }}
                            >
                                <ListItemIcon sx={{
                                    minWidth: collapsed ? 0 : 40,
                                    color: isActive ? theme.palette.primary.main : theme.palette.text.secondary,
                                    justifyContent: 'center',
                                }}>
                                    {item.icon}
                                </ListItemIcon>
                                {!collapsed && (
                                    <ListItemText
                                        primary={item.label}
                                        primaryTypographyProps={{
                                            fontSize: '0.8125rem',
                                            fontWeight: isActive ? 700 : 500,
                                        }}
                                    />
                                )}
                            </ListItemButton>
                        </ListItem>
                    );
                })}
            </List>
        </Box>
    );
}
