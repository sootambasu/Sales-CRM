import React, { useState } from 'react';
import {
    Box, Grid, Card, CardContent, Typography, Chip, Skeleton,
    useTheme, alpha, LinearProgress, useMediaQuery, Button, IconButton,
    Dialog, DialogTitle, DialogContent, DialogActions, Switch, FormControlLabel, FormGroup, TextField,
    MenuItem, Select, InputLabel, FormControl, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper
} from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import SpeedIcon from '@mui/icons-material/Speed';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import PeopleIcon from '@mui/icons-material/People';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import SettingsIcon from '@mui/icons-material/Settings';
import { useDashboard } from '../hooks/useData';
import { useDashboardStore } from '../store/useDashboardStore';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';

const formatCurrency = (val: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', compactDisplay: 'short' }).format(val);

const CHART_COLORS = ['#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE', '#DBEAFE'];
const RISK_COLORS = { low: '#10B981', medium: '#F59E0B', high: '#EF4444', critical: '#991B1B' };

interface KPICardProps {
    title: string;
    value: string;
    subtitle?: string;
    icon: React.ReactNode;
    gradient: string;
    trend?: number;
}

function KPICard({ title, value, subtitle, icon, gradient, trend }: KPICardProps) {
    const theme = useTheme();
    return (
        <Card sx={{ position: 'relative', overflow: 'hidden' }}>
            <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box>
                        <Typography variant="body2" sx={{ color: theme.palette.text.secondary, fontWeight: 500, mb: 0.5 }}>
                            {title}
                        </Typography>
                        <Typography variant="h3" sx={{ fontWeight: 800, fontSize: '1.75rem', lineHeight: 1.2 }}>
                            {value}
                        </Typography>
                        {subtitle && (
                            <Typography variant="body2" sx={{ mt: 0.5, color: theme.palette.text.secondary }}>
                                {subtitle}
                            </Typography>
                        )}
                    </Box>
                    <Box sx={{
                        width: 48, height: 48, borderRadius: '14px',
                        background: gradient,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#FFF', boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.2)}`,
                    }}>
                        {icon}
                    </Box>
                </Box>
                {trend !== undefined && (
                    <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        {trend >= 0 ? <TrendingUpIcon sx={{ fontSize: 16, color: '#10B981' }} /> : <TrendingDownIcon sx={{ fontSize: 16, color: '#EF4444' }} />}
                        <Typography variant="body2" sx={{ fontWeight: 600, color: trend >= 0 ? '#10B981' : '#EF4444' }}>
                            {Math.abs(trend)}%
                        </Typography>
                        <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>vs last month</Typography>
                    </Box>
                )}
            </CardContent>
            {/* Decorative bar */}
            <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: gradient }} />
        </Card>
    );
}

export default function DashboardPage() {
    const { data, isLoading } = useDashboard();
    const {
        showKpis, showRevenueChart, showFunnelChart, showRecentActivities, showHighRiskOpps, customWidgets,
        toggleWidget, resetDefaults
    } = useDashboardStore();
    const [settingsOpen, setSettingsOpen] = useState(false);

    // Custom Widget Builder State
    const [showWidgetBuilder, setShowWidgetBuilder] = useState(false);
    const [newWidgetTitle, setNewWidgetTitle] = useState('');
    const [newWidgetEntity, setNewWidgetEntity] = useState('Opportunity');
    const [newWidgetAggregation, setNewWidgetAggregation] = useState('Count');
    const [newWidgetField, setNewWidgetField] = useState('Id');
    const [newWidgetDisplayType, setNewWidgetDisplayType] = useState<'Metric' | 'BarChart' | 'LineChart' | 'List'>('Metric');
    const [newWidgetColor, setNewWidgetColor] = useState(CHART_COLORS[0]);

    // Drill-Down State
    const [drillDownWidget, setDrillDownWidget] = useState<any>(null);

    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const chartHeight = isMobile ? 220 : 320;
    const pieHeight = isMobile ? 180 : 240;

    if (isLoading || !data) {
        return (
            <Box>
                <Typography variant="h2" sx={{ mb: 3 }}>Dashboard</Typography>
                <Grid container spacing={3}>
                    {[1, 2, 3, 4].map(i => (
                        <Grid item xs={12} sm={6} lg={3} key={i}><Skeleton variant="rounded" height={140} sx={{ borderRadius: 4 }} /></Grid>
                    ))}
                    <Grid item xs={12} md={8}><Skeleton variant="rounded" height={380} sx={{ borderRadius: 4 }} /></Grid>
                    <Grid item xs={12} md={4}><Skeleton variant="rounded" height={380} sx={{ borderRadius: 4 }} /></Grid>
                </Grid>
            </Box>
        );
    }

    const { kpis, funnel, forecast, riskSummary } = data;

    // Forecast pie chart data
    const forecastData = [
        { name: 'Commit', value: forecast?.commitValue || 0, color: '#10B981' },
        { name: 'Best Case', value: forecast?.bestCaseValue || 0, color: '#2563EB' },
        { name: 'Pipeline', value: (forecast?.totalPipeline || 0) - (forecast?.commitValue || 0) - (forecast?.bestCaseValue || 0), color: '#60A5FA' },
    ].filter(d => d.value > 0);

    // Risk donut data
    const riskData = [
        { name: 'Low', value: riskSummary.low, color: RISK_COLORS.low },
        { name: 'Medium', value: riskSummary.medium, color: RISK_COLORS.medium },
        { name: 'High', value: riskSummary.high, color: RISK_COLORS.high },
        { name: 'Critical', value: riskSummary.critical, color: RISK_COLORS.critical },
    ].filter(d => d.value > 0);

    return (
        <Box>
            <Box sx={{ mb: { xs: 2, md: 3 }, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 1 }}>
                <Box>
                    <Typography variant="h2" sx={{ fontSize: { xs: '1.5rem', md: '2rem' } }}>Dashboard</Typography>
                    <Typography variant="body1" sx={{ color: theme.palette.text.secondary, mt: 0.5 }}>
                        Executive overview of your sales pipeline
                    </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                    <Chip label="Live" color="success" size="small" variant="outlined" sx={{
                        animation: 'pulse 2s infinite',
                        '@keyframes pulse': {
                            '0%, 100%': { opacity: 1 },
                            '50%': { opacity: 0.6 },
                        },
                    }} />
                    <Button
                        variant="outlined"
                        size="small"
                        startIcon={<SettingsIcon />}
                        onClick={() => setSettingsOpen(true)}
                        sx={{ borderRadius: 2 }}
                    >
                        Customize
                    </Button>
                </Box>
            </Box>

            {/* KPI Cards & Custom Widgets */}
            {showKpis && (
                <Grid container spacing={2.5} sx={{ mb: 3 }}>
                    {customWidgets.map((cw) => {
                        const isMetric = !cw.displayType || cw.displayType === 'Metric';
                        return (
                            <Grid item xs={12} sm={isMetric ? 6 : 12} lg={isMetric ? 3 : 6} key={cw.id}>
                                {isMetric ? (
                                    <Box onClick={() => setDrillDownWidget(cw)} sx={{ cursor: 'pointer', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' } }}>
                                        <KPICard
                                            title={cw.title}
                                            value={cw.value}
                                            icon={<TrendingUpIcon />}
                                            gradient={`linear-gradient(135deg, ${cw.color}, ${alpha(cw.color, 0.6)})`}
                                        />
                                    </Box>
                                ) : (
                                    <Card sx={{ height: 300, cursor: 'pointer', transition: 'box-shadow 0.2s', '&:hover': { boxShadow: theme.shadows[6] } }} onClick={() => setDrillDownWidget(cw)}>
                                        <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                                <Typography variant="h6">{cw.title}</Typography>
                                                <Chip label={cw.displayType} size="small" sx={{ bgcolor: alpha(cw.color, 0.1), color: cw.color }} />
                                            </Box>
                                            <Box sx={{ flexGrow: 1, minHeight: 0 }}>
                                                {cw.displayType === 'BarChart' && (
                                                    <ResponsiveContainer width="100%" height="100%">
                                                        <BarChart data={cw.mockData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                                                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                                            <Tooltip cursor={{ fill: alpha(cw.color, 0.1) }} />
                                                            <Bar dataKey="value" fill={cw.color} radius={[4, 4, 0, 0]} />
                                                        </BarChart>
                                                    </ResponsiveContainer>
                                                )}
                                                {cw.displayType === 'LineChart' && (
                                                    <ResponsiveContainer width="100%" height="100%">
                                                        <AreaChart data={cw.mockData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                                                            <defs>
                                                                <linearGradient id={`grad-${cw.id}`} x1="0" y1="0" x2="0" y2="1">
                                                                    <stop offset="5%" stopColor={cw.color} stopOpacity={0.3} />
                                                                    <stop offset="95%" stopColor={cw.color} stopOpacity={0} />
                                                                </linearGradient>
                                                            </defs>
                                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                                                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                                            <Tooltip />
                                                            <Area type="monotone" dataKey="value" stroke={cw.color} strokeWidth={3} fillOpacity={1} fill={`url(#grad-${cw.id})`} />
                                                        </AreaChart>
                                                    </ResponsiveContainer>
                                                )}
                                                {cw.displayType === 'List' && (
                                                    <Box sx={{ overflowY: 'auto', height: 190 }}>
                                                        {cw.mockData?.slice(0, 5).map((row, idx) => (
                                                            <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', p: 1.5, borderBottom: `1px solid ${theme.palette.divider}`, '&:last-child': { borderBottom: 'none' } }}>
                                                                <Typography variant="body2">{row.name}</Typography>
                                                                <Typography variant="body2" fontWeight={600} color={cw.color}>{row.value}</Typography>
                                                            </Box>
                                                        ))}
                                                    </Box>
                                                )}
                                            </Box>
                                        </CardContent>
                                    </Card>
                                )}
                            </Grid>
                        );
                    })}
                    <Grid item xs={12} sm={6} lg={3}>
                        <KPICard
                            title="Total Pipeline"
                            value={formatCurrency(kpis.totalPipeline)}
                            subtitle={`${kpis.openOpportunities} open deals`}
                            icon={<AccountBalanceWalletIcon />}
                            gradient="linear-gradient(135deg, #2563EB, #3B82F6)"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} lg={3}>
                        <KPICard
                            title="Weighted Pipeline"
                            value={formatCurrency(kpis.weightedPipeline)}
                            subtitle="Probability-adjusted"
                            icon={<SpeedIcon />}
                            gradient="linear-gradient(135deg, #7C3AED, #A78BFA)"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} lg={3}>
                        <KPICard
                            title="Won Revenue"
                            value={formatCurrency(kpis.wonRevenue)}
                            subtitle={`${kpis.winRate.toFixed(1)}% win rate`}
                            icon={<EmojiEventsIcon />}
                            gradient="linear-gradient(135deg, #10B981, #34D399)"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} lg={3}>
                        <KPICard
                            title="Avg Deal Size"
                            value={formatCurrency(kpis.avgDealSize)}
                            subtitle={`${kpis.totalAccounts} accounts`}
                            icon={<ShowChartIcon />}
                            gradient="linear-gradient(135deg, #E6007E, #FF4DA6)"
                        />
                    </Grid>
                </Grid>
            )}

            {/* Charts Row */}
            {(showFunnelChart || showRevenueChart) && (
                <Grid container spacing={2.5} sx={{ mb: 3 }}>
                    {/* Pipeline Funnel */}
                    {showFunnelChart && (
                        <Grid item xs={12} md={8}>
                            <Card>
                                <CardContent>
                                    <Typography variant="h5" sx={{ mb: 2.5 }}>Pipeline Funnel</Typography>
                                    <ResponsiveContainer width="100%" height={chartHeight}>
                                        <BarChart data={funnel} layout="vertical" barSize={28}>
                                            <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                                            <XAxis type="number" hide />
                                            <YAxis type="category" dataKey="stage" width={isMobile ? 80 : 120} tick={{ fontSize: isMobile ? 10 : 12, fontWeight: 500 }} />
                                            <Tooltip
                                                formatter={(val: number) => formatCurrency(val)}
                                                contentStyle={{ borderRadius: 12, border: 'none', boxShadow: theme.shadows[3] }}
                                            />
                                            <Bar dataKey="value" radius={[0, 6, 6, 0]} fill="url(#blueGradient)">
                                                {funnel.map((_: any, i: number) => (
                                                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                        </Grid>
                    )}

                    {/* Forecast Pie */}
                    {showRevenueChart && (
                        <Grid item xs={12} md={4}>
                            <Card>
                                <CardContent>
                                    <Typography variant="h5" sx={{ mb: 2.5 }}>Forecast Breakdown</Typography>
                                    {forecastData.length > 0 ? (
                                        <ResponsiveContainer width="100%" height={pieHeight}>
                                            <PieChart>
                                                <Pie
                                                    data={forecastData}
                                                    dataKey="value"
                                                    cx="50%" cy="50%"
                                                    innerRadius={60} outerRadius={90}
                                                    paddingAngle={4}
                                                >
                                                    {forecastData.map((entry, i) => (
                                                        <Cell key={i} fill={entry.color} />
                                                    ))}
                                                </Pie>
                                                <Tooltip formatter={(val: number) => formatCurrency(val)} />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <Box sx={{ height: 240, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Typography color="text.secondary">No forecast data</Typography>
                                        </Box>
                                    )}
                                    <Box sx={{ mt: 1 }}>
                                        {forecastData.map(d => (
                                            <Box key={d.name} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: d.color }} />
                                                    <Typography variant="body2">{d.name}</Typography>
                                                </Box>
                                                <Typography variant="body2" fontWeight={600}>{formatCurrency(d.value)}</Typography>
                                            </Box>
                                        ))}
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    )}
                </Grid>
            )}

            {/* Risk Summary */}
            {showHighRiskOpps && (
                <Grid container spacing={2.5} sx={{ mb: 3 }}>
                    <Grid item xs={12} md={6}>
                        <Card>
                            <CardContent>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                    <WarningAmberIcon sx={{ color: '#F59E0B' }} />
                                    <Typography variant="h5">Risk Distribution</Typography>
                                </Box>
                                {riskData.length > 0 ? (
                                    <Box>
                                        {riskData.map(d => {
                                            const total = riskData.reduce((s, r) => s + r.value, 0);
                                            const pct = total > 0 ? (d.value / total) * 100 : 0;
                                            return (
                                                <Box key={d.name} sx={{ mb: 1.5 }}>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                                        <Typography variant="body2" fontWeight={600}>{d.name}</Typography>
                                                        <Typography variant="body2" color="text.secondary">{d.value} deals</Typography>
                                                    </Box>
                                                    <LinearProgress
                                                        variant="determinate" value={pct}
                                                        sx={{
                                                            height: 8, borderRadius: 4,
                                                            bgcolor: alpha(d.color, 0.1),
                                                            '& .MuiLinearProgress-bar': { bgcolor: d.color, borderRadius: 4 },
                                                        }}
                                                    />
                                                </Box>
                                            );
                                        })}
                                    </Box>
                                ) : (
                                    <Typography color="text.secondary">No risk data available</Typography>
                                )}
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* Critical Deals */}
                    <Grid item xs={12} md={6}>
                        <Card>
                            <CardContent>
                                <Typography variant="h5" sx={{ mb: 2 }}>Critical Deals</Typography>
                                {riskSummary.criticalDeals.length > 0 ? (
                                    riskSummary.criticalDeals.map((deal: any) => (
                                        <Box key={deal.id} sx={{
                                            p: 1.5, mb: 1, borderRadius: 2,
                                            bgcolor: alpha('#EF4444', 0.05),
                                            border: `1px solid ${alpha('#EF4444', 0.15)}`,
                                            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                        }}>
                                            <Box>
                                                <Typography variant="body2" fontWeight={600}>{deal.name}</Typography>
                                                <Typography variant="body2" color="text.secondary">{formatCurrency(deal.amount)}</Typography>
                                            </Box>
                                            <Chip label={`Risk: ${deal.riskScore}`} size="small" color="error" variant="outlined" />
                                        </Box>
                                    ))
                                ) : (
                                    <Box sx={{ py: 4, textAlign: 'center' }}>
                                        <EmojiEventsIcon sx={{ fontSize: 40, color: '#10B981', mb: 1 }} />
                                        <Typography color="text.secondary">No critical deals — great health!</Typography>
                                    </Box>
                                )}
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            )}

            {/* Customize Settings Dialog */}
            <Dialog open={settingsOpen} onClose={() => setSettingsOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
                <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>Customize Dashboard</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        Select the widgets you want to see on your dashboard.
                    </Typography>
                    <FormGroup sx={{ gap: 1 }}>
                        <FormControlLabel control={<Switch checked={showKpis} onChange={() => toggleWidget('showKpis')} />} label={<Typography variant="body2" fontWeight={500}>Key Performance Indicators</Typography>} />
                        <FormControlLabel control={<Switch checked={showFunnelChart} onChange={() => toggleWidget('showFunnelChart')} />} label={<Typography variant="body2" fontWeight={500}>Pipeline Funnel Chart</Typography>} />
                        <FormControlLabel control={<Switch checked={showRevenueChart} onChange={() => toggleWidget('showRevenueChart')} />} label={<Typography variant="body2" fontWeight={500}>Forecast Breakdown Pie</Typography>} />
                        <FormControlLabel control={<Switch checked={showHighRiskOpps} onChange={() => toggleWidget('showHighRiskOpps')} />} label={<Typography variant="body2" fontWeight={500}>Risk Distribution & Critical Deals</Typography>} />
                    </FormGroup>
                    <Box sx={{ mt: 3, pt: 2, borderTop: `1px dashed ${theme.palette.divider}` }}>
                        <Typography variant="subtitle2" sx={{ mb: 1 }}>Custom KPIs</Typography>
                        {customWidgets.map(w => (
                            <Box key={w.id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                <Typography variant="body2">{w.title}</Typography>
                                <Button size="small" color="error" onClick={() => useDashboardStore.getState().removeCustomWidget(w.id)}>Remove</Button>
                            </Box>
                        ))}
                        {showWidgetBuilder ? (
                            <Box sx={{ mt: 2, p: 2, bgcolor: alpha(theme.palette.primary.main, 0.05), borderRadius: 2 }}>
                                <TextField
                                    size="small" fullWidth label="Metric Title"
                                    value={newWidgetTitle} onChange={e => setNewWidgetTitle(e.target.value)}
                                    sx={{ mb: 1.5 }}
                                />
                                <Box sx={{ display: 'flex', gap: 1, mb: 1.5 }}>
                                    <FormControl size="small" fullWidth>
                                        <InputLabel>Entity</InputLabel>
                                        <Select value={newWidgetEntity} label="Entity" onChange={e => setNewWidgetEntity(e.target.value)}>
                                            <MenuItem value="Opportunity">Opportunity</MenuItem>
                                            <MenuItem value="Account">Account</MenuItem>
                                            <MenuItem value="Contact">Contact</MenuItem>
                                            <MenuItem value="Lead">Lead</MenuItem>
                                        </Select>
                                    </FormControl>
                                    <FormControl size="small" fullWidth>
                                        <InputLabel>Aggregation</InputLabel>
                                        <Select value={newWidgetAggregation} label="Aggregation" onChange={e => setNewWidgetAggregation(e.target.value)}>
                                            <MenuItem value="Count">Count</MenuItem>
                                            <MenuItem value="Sum">Sum</MenuItem>
                                            <MenuItem value="Average">Average</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Box>
                                <FormControl size="small" fullWidth sx={{ mb: 1.5 }}>
                                    <InputLabel>Target Field</InputLabel>
                                    <Select value={newWidgetField} label="Target Field" onChange={e => setNewWidgetField(e.target.value)}>
                                        <MenuItem value="Id">Id</MenuItem>
                                        <MenuItem value="Amount">Amount</MenuItem>
                                        <MenuItem value="ExpectedRevenue">Expected Revenue</MenuItem>
                                    </Select>
                                </FormControl>
                                <FormControl size="small" fullWidth sx={{ mb: 1.5 }}>
                                    <InputLabel>Display Format</InputLabel>
                                    <Select value={newWidgetDisplayType} label="Display Format" onChange={e => setNewWidgetDisplayType(e.target.value as any)}>
                                        <MenuItem value="Metric">Single KPI Metric (Number)</MenuItem>
                                        <MenuItem value="BarChart">Bar Chart (Categorical)</MenuItem>
                                        <MenuItem value="LineChart">Line Chart (Time Series)</MenuItem>
                                        <MenuItem value="List">Data List (Top N)</MenuItem>
                                    </Select>
                                </FormControl>
                                <Typography variant="caption" sx={{ mb: 1, display: 'block' }}>Background Color</Typography>
                                <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                                    {CHART_COLORS.map(c => (
                                        <Box
                                            key={c}
                                            onClick={() => setNewWidgetColor(c)}
                                            sx={{
                                                width: 24, height: 24, borderRadius: '50%', bgcolor: c, cursor: 'pointer',
                                                border: newWidgetColor === c ? `2px solid ${theme.palette.text.primary}` : 'none'
                                            }}
                                        />
                                    ))}
                                </Box>
                                <Box sx={{ display: 'flex', gap: 1 }}>
                                    <Button size="small" variant="outlined" fullWidth onClick={() => setShowWidgetBuilder(false)}>Cancel</Button>
                                    <Button size="small" variant="contained" fullWidth disabled={!newWidgetTitle} onClick={() => {
                                        let mockValue = Math.floor(Math.random() * 100).toString();
                                        if (newWidgetAggregation === 'Sum') mockValue = `$${Math.floor(Math.random() * 5000)}k`;
                                        if (newWidgetAggregation === 'Average') mockValue = `$${Math.floor(Math.random() * 50)}k`;
                                        if (newWidgetAggregation === 'Count') mockValue = Math.floor(Math.random() * 500).toString();

                                        let mockDataPayload: any[] = [];
                                        if (newWidgetDisplayType !== 'Metric') {
                                            const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
                                            mockDataPayload = labels.map(l => ({
                                                name: l,
                                                value: Math.floor(Math.random() * (newWidgetAggregation === 'Count' ? 100 : 50000)),
                                                detail: `Detailed view for ${l}`
                                            }));
                                        }

                                        useDashboardStore.getState().addCustomWidget({
                                            id: Date.now().toString(),
                                            title: newWidgetTitle,
                                            value: mockValue,
                                            color: newWidgetColor,
                                            displayType: newWidgetDisplayType,
                                            mockData: mockDataPayload,
                                            logic: {
                                                entity: newWidgetEntity,
                                                aggregation: newWidgetAggregation,
                                                field: newWidgetField
                                            }
                                        });
                                        setShowWidgetBuilder(false);
                                        setNewWidgetTitle('');
                                    }}>Add</Button>
                                </Box>
                            </Box>
                        ) : (
                            <Button
                                variant="outlined"
                                size="small"
                                fullWidth
                                sx={{ mt: 1 }}
                                onClick={() => setShowWidgetBuilder(true)}
                            >
                                + Add Custom Metric
                            </Button>
                        )}
                    </Box>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2.5, justifyContent: 'space-between' }}>
                    <Button onClick={resetDefaults} color="error" size="small">Reset Default</Button>
                    <Button variant="contained" onClick={() => setSettingsOpen(false)}>Done</Button>
                </DialogActions>
            </Dialog>

            {/* Drill Down Modal */}
            <Dialog open={!!drillDownWidget} onClose={() => setDrillDownWidget(null)} maxWidth="md" fullWidth>
                <DialogTitle sx={{ fontWeight: 700, pb: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                        Drill Down: {drillDownWidget?.title}
                        <Typography variant="body2" color="text.secondary">
                            {drillDownWidget?.logic?.entity} • {drillDownWidget?.logic?.aggregation} of {drillDownWidget?.logic?.field}
                        </Typography>
                    </Box>
                    <Chip label={drillDownWidget?.displayType || 'Metric'} color="primary" variant="outlined" size="small" />
                </DialogTitle>
                <DialogContent dividers>
                    {drillDownWidget?.mockData && drillDownWidget.mockData.length > 0 ? (
                        <TableContainer component={Paper} variant="outlined">
                            <Table size="small">
                                <TableHead sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                                    <TableRow>
                                        <TableCell><strong>Segment</strong></TableCell>
                                        <TableCell align="right"><strong>Value</strong></TableCell>
                                        <TableCell><strong>Details</strong></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {drillDownWidget.mockData.map((row: any, i: number) => (
                                        <TableRow key={i} hover>
                                            <TableCell>{row.name}</TableCell>
                                            <TableCell align="right" sx={{ fontWeight: 600, color: drillDownWidget.color }}>{row.value}</TableCell>
                                            <TableCell>{row.detail}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    ) : (
                        <Box sx={{ py: 4, textAlign: 'center' }}>
                            <Typography variant="body1" color="text.secondary">Detailed records for this metric are generated here.</Typography>
                            <Box sx={{ mt: 2, p: 2, bgcolor: alpha(drillDownWidget?.color || '#ccc', 0.1), borderRadius: 2, display: 'inline-block' }}>
                                <Typography variant="h4" sx={{ color: drillDownWidget?.color, fontWeight: 700 }}>
                                    {drillDownWidget?.value}
                                </Typography>
                            </Box>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDrillDownWidget(null)}>Close Viewer</Button>
                </DialogActions>
            </Dialog>
        </Box >
    );
}
