import React, { useState } from 'react';
import { Box, Typography, Card, CardContent, Button, useTheme, Grid, alpha } from '@mui/material';
import AssessmentIcon from '@mui/icons-material/Assessment';
import AddIcon from '@mui/icons-material/Add';
import { useReports } from '../hooks/useReports';
import ReportBuilder from './components/ReportBuilder';

export default function ReportsPage() {
    const theme = useTheme();
    const { data: response, isLoading } = useReports();
    const [builderOpen, setBuilderOpen] = useState(false);

    const reports = response?.data || [];

    if (builderOpen) {
        return (
            <Box sx={{ height: 'calc(100vh - 120px)' }}>
                <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="h3">Custom Report Builder</Typography>
                    <Button variant="outlined" onClick={() => setBuilderOpen(false)}>
                        Exit Builder
                    </Button>
                </Box>
                <Card sx={{ height: '100%' }}>
                    <CardContent sx={{ height: '100%', p: 0, '&:last-child': { pb: 0 } }}>
                        <ReportBuilder onClose={() => setBuilderOpen(false)} />
                    </CardContent>
                </Card>
            </Box>
        );
    }

    return (
        <Box>
            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                    <Typography variant="h2">Custom Reports</Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
                        Design grid reports and configure custom KPIs for your dashboards.
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => setBuilderOpen(true)}
                    sx={{ borderRadius: 2 }}
                >
                    New Report
                </Button>
            </Box>

            {!isLoading && reports.length === 0 && (
                <Box sx={{ py: 8, textAlign: 'center', bgcolor: theme.palette.background.paper, borderRadius: 3, border: `1px dashed ${theme.palette.divider}` }}>
                    <AssessmentIcon sx={{ fontSize: 48, color: theme.palette.text.disabled, mb: 1 }} />
                    <Typography variant="h6" color="text.secondary">No custom reports found</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        Click "New Report" to design your first custom KPI and grid layout.
                    </Typography>
                </Box>
            )}

            {reports.length > 0 && (
                <Grid container spacing={3}>
                    {reports.map((report: any) => (
                        <Grid item xs={12} sm={6} md={4} key={report.id}>
                            <Card sx={{ '&:hover': { boxShadow: theme.shadows[4] }, cursor: 'pointer', transition: 'box-shadow 0.2s' }}>
                                <CardContent>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                                        <AssessmentIcon color="primary" />
                                        <Typography variant="h6">{report.name}</Typography>
                                    </Box>
                                    <Typography variant="body2" color="text.secondary">
                                        {report.description || 'No description provided'}
                                    </Typography>
                                    <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                                        <Typography variant="caption" sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: theme.palette.primary.main, px: 1, py: 0.5, borderRadius: 1 }}>
                                            Base Object: {report.baseObjectApiName}
                                        </Typography>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}
        </Box>
    );
}
