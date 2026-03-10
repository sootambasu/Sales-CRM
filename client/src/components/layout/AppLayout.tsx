import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
    Box, Drawer, AppBar, Toolbar, IconButton, Typography, Avatar, useTheme, Tooltip,
    useMediaQuery, BottomNavigation, BottomNavigationAction, SwipeableDrawer
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import AutoModeIcon from '@mui/icons-material/AutoMode';
import DashboardIcon from '@mui/icons-material/Dashboard';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import BusinessIcon from '@mui/icons-material/Business';
import EventNoteIcon from '@mui/icons-material/EventNote';
import SettingsIcon from '@mui/icons-material/Settings';
import Sidebar from './Sidebar';
import { useUIStore, useAuthStore } from '../../store';

const DRAWER_WIDTH = 260;
const DRAWER_COLLAPSED = 72;
const MOBILE_BOTTOM_NAV_HEIGHT = 56;

// Bottom nav items for mobile (top 5 most-used)
const mobileNavItems = [
    { label: 'Dashboard', path: '/dashboard', icon: <DashboardIcon /> },
    { label: 'Deals', path: '/opportunities', icon: <TrendingUpIcon /> },
    { label: 'Accounts', path: '/accounts', icon: <BusinessIcon /> },
    { label: 'Activities', path: '/activities', icon: <EventNoteIcon /> },
    { label: 'Admin', path: '/admin', icon: <SettingsIcon /> },
];

export default function AppLayout() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));      // ≤767px
    const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'lg')); // 768–1199px
    const sidebarOpen = useUIStore((s) => s.sidebarOpen);
    const toggleSidebar = useUIStore((s) => s.toggleSidebar);
    const themeMode = useUIStore((s) => s.themeMode);
    const setThemeMode = useUIStore((s) => s.setThemeMode);
    const user = useAuthStore((s) => s.user);
    const location = useLocation();
    const navigate = useNavigate();

    const [mobileDrawerOpen, setMobileDrawerOpen] = React.useState(false);

    // Auto-collapse sidebar on tablet
    const effectiveOpen = isMobile ? false : isTablet ? false : sidebarOpen;
    const drawerWidth = effectiveOpen ? DRAWER_WIDTH : DRAWER_COLLAPSED;

    const cycleTheme = () => {
        const modes: Array<'light' | 'dark' | 'system'> = ['light', 'dark', 'system'];
        const idx = modes.indexOf(themeMode);
        setThemeMode(modes[(idx + 1) % 3]);
    };

    const themeIcon = themeMode === 'light' ? <LightModeIcon /> : themeMode === 'dark' ? <DarkModeIcon /> : <AutoModeIcon />;

    const logoContent = (
        <Box sx={{
            height: 64, display: 'flex', alignItems: 'center',
            px: effectiveOpen || isMobile ? 2.5 : 1.5, gap: 1.5,
            borderBottom: `1px solid ${theme.palette.divider}`,
        }}>
            <Box sx={{
                width: 36, height: 36, borderRadius: '10px',
                background: 'linear-gradient(135deg, #2563EB 0%, #E6007E 100%)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#FFF', fontWeight: 800, fontSize: '0.875rem', flexShrink: 0,
            }}>
                S
            </Box>
            {(effectiveOpen || isMobile) && (
                <Typography variant="h6" sx={{
                    fontWeight: 800, fontSize: '1rem',
                    background: 'linear-gradient(135deg, #2563EB, #E6007E)',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                    whiteSpace: 'nowrap',
                }}>
                    SALES IQ
                </Typography>
            )}
        </Box>
    );

    const sidebarContent = (
        <>
            {logoContent}
            <Sidebar collapsed={!effectiveOpen && !isMobile} />
            {!isMobile && (
                <Box sx={{ mt: 'auto', p: 1.5, borderTop: `1px solid ${theme.palette.divider}` }}>
                    <IconButton onClick={toggleSidebar} size="small" sx={{ width: '100%' }}>
                        {effectiveOpen ? <ChevronLeftIcon /> : <MenuIcon />}
                    </IconButton>
                </Box>
            )}
        </>
    );

    const currentNavIdx = mobileNavItems.findIndex(i => location.pathname === i.path);

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh' }}>
            {/* Desktop/Tablet: Permanent Drawer */}
            {!isMobile && (
                <Drawer
                    variant="permanent"
                    sx={{
                        width: drawerWidth,
                        flexShrink: 0,
                        transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        '& .MuiDrawer-paper': {
                            width: drawerWidth,
                            overflow: 'hidden',
                            transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                            background: theme.palette.mode === 'dark'
                                ? 'linear-gradient(180deg, #1A1A2E 0%, #16213E 100%)'
                                : 'linear-gradient(180deg, #FFFFFF 0%, #F8F9FB 100%)',
                            borderRight: `1px solid ${theme.palette.divider}`,
                        },
                    }}
                >
                    {sidebarContent}
                </Drawer>
            )}

            {/* Mobile: Swipeable Temporary Drawer */}
            {isMobile && (
                <SwipeableDrawer
                    open={mobileDrawerOpen}
                    onOpen={() => setMobileDrawerOpen(true)}
                    onClose={() => setMobileDrawerOpen(false)}
                    sx={{
                        '& .MuiDrawer-paper': {
                            width: DRAWER_WIDTH,
                            background: theme.palette.mode === 'dark'
                                ? 'linear-gradient(180deg, #1A1A2E 0%, #16213E 100%)'
                                : 'linear-gradient(180deg, #FFFFFF 0%, #F8F9FB 100%)',
                        },
                    }}
                >
                    <Box onClick={() => setMobileDrawerOpen(false)}>
                        {logoContent}
                        <Sidebar collapsed={false} />
                    </Box>
                </SwipeableDrawer>
            )}

            {/* Main Content */}
            <Box sx={{
                flexGrow: 1, display: 'flex', flexDirection: 'column',
                pb: isMobile ? `${MOBILE_BOTTOM_NAV_HEIGHT}px` : 0,
            }}>
                <AppBar
                    position="sticky"
                    elevation={0}
                    sx={{
                        background: theme.palette.background.paper,
                        borderBottom: `1px solid ${theme.palette.divider}`,
                    }}
                >
                    <Toolbar sx={{ minHeight: { xs: 56, sm: 64 } }}>
                        {isMobile && (
                            <IconButton edge="start" onClick={() => setMobileDrawerOpen(true)} sx={{ mr: 1 }}>
                                <MenuIcon />
                            </IconButton>
                        )}
                        {isMobile && (
                            <Typography variant="subtitle1" sx={{
                                fontWeight: 700,
                                background: 'linear-gradient(135deg, #2563EB, #E6007E)',
                                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                            }}>
                                SALES IQ
                            </Typography>
                        )}
                        <Box sx={{ flexGrow: 1 }} />
                        <Tooltip title={`Theme: ${themeMode}`}>
                            <IconButton onClick={cycleTheme} size="small" sx={{ mr: 1.5 }}>
                                {themeIcon}
                            </IconButton>
                        </Tooltip>
                        <Avatar
                            sx={{
                                width: 34, height: 34,
                                background: 'linear-gradient(135deg, #2563EB, #E6007E)',
                                fontSize: '0.875rem', fontWeight: 700,
                            }}
                        >
                            {user?.displayName?.charAt(0) || 'U'}
                        </Avatar>
                    </Toolbar>
                </AppBar>

                {/* Page content — responsive padding */}
                <Box component="main" sx={{
                    flexGrow: 1,
                    p: { xs: 1.5, sm: 2, md: 3 },
                    overflow: 'auto',
                }}>
                    <Outlet />
                </Box>
            </Box>

            {/* Mobile: Bottom Navigation */}
            {isMobile && (
                <BottomNavigation
                    value={currentNavIdx >= 0 ? currentNavIdx : 0}
                    onChange={(_, newValue) => navigate(mobileNavItems[newValue].path)}
                    showLabels
                    sx={{
                        position: 'fixed', bottom: 0, left: 0, right: 0,
                        height: MOBILE_BOTTOM_NAV_HEIGHT,
                        borderTop: `1px solid ${theme.palette.divider}`,
                        background: theme.palette.background.paper,
                        zIndex: theme.zIndex.appBar,
                        '& .MuiBottomNavigationAction-root': {
                            minWidth: 0,
                            '&.Mui-selected': { color: theme.palette.primary.main },
                        },
                    }}
                >
                    {mobileNavItems.map(item => (
                        <BottomNavigationAction key={item.path} label={item.label} icon={item.icon} />
                    ))}
                </BottomNavigation>
            )}
        </Box>
    );
}
