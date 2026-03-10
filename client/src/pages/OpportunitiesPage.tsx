import React, { useState } from 'react';
import {
    Box, Typography, Card, CardContent, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, Chip, IconButton, TextField, InputAdornment,
    Button, useTheme, alpha, Skeleton, Dialog, DialogTitle, DialogContent,
    DialogActions, MenuItem, Select, FormControl, InputLabel, Snackbar, Alert, Paper
} from '@mui/material';
import { DataGrid, GridColDef, GridToolbar } from '@mui/x-data-grid';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import { useOpportunities, useCreateOpportunity, useUpdateOpportunity } from '../hooks/useData';

const STAGE_COLORS: Record<string, string> = {
    Prospecting: '#64748B', Qualification: '#7C3AED', NeedsAnalysis: '#2563EB',
    Proposal: '#0891B2', Negotiation: '#E6007E', ClosedWon: '#10B981', ClosedLost: '#EF4444',
};

const RISK_CHIP_COLORS: Record<string, 'success' | 'warning' | 'error' | 'default'> = {
    Low: 'success', Medium: 'warning', High: 'error', Critical: 'error',
};

const formatCurrency = (val: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(val);

export default function OpportunitiesPage() {
    const theme = useTheme();
    const [search, setSearch] = useState('');
    const [openDialog, setOpenDialog] = useState(false);
    const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'info' }>(
        { open: false, message: '', severity: 'success' }
    );
    const [formData, setFormData] = useState({ name: '', amount: '', stage: 'Prospecting', ownerId: '', accountId: '', expectedCloseDate: '' });

    const { data, isLoading, refetch } = useOpportunities({ search, page: 1, pageSize: 50 });
    const createMutation = useCreateOpportunity();
    const updateMutation = useUpdateOpportunity();

    const opportunities = data?.data || [];

    const handleCreate = async () => {
        await createMutation.mutateAsync({
            ...formData,
            amount: parseFloat(formData.amount) || 0,
        });
        setOpenDialog(false);
        setFormData({ name: '', amount: '', stage: 'Prospecting', ownerId: '', accountId: '', expectedCloseDate: '' });
    };

    const handleStageChange = async (oppId: string, newStage: string) => {
        await updateMutation.mutateAsync({ id: oppId, data: { stage: newStage } });
        refetch();
        if (newStage === 'ClosedWon') {
            setSnackbar({
                open: true,
                message: '📦 Pipeline: Draft Order auto-created from this ClosedWon opportunity!',
                severity: 'success',
            });
        }
    };

    const columns: GridColDef[] = [
        { field: 'name', headerName: 'Name', flex: 1, minWidth: 200 },
        {
            field: 'stage', headerName: 'Stage', width: 180,
            renderCell: (params) => (
                <Select
                    value={params.value || 'Prospecting'}
                    size="small"
                    onChange={(e) => handleStageChange(params.row.id, e.target.value)}
                    sx={{
                        minWidth: 150, height: 32, fontSize: '0.875rem',
                        '& .MuiSelect-select': { py: 0.5, px: 1.5 },
                        backgroundColor: alpha(STAGE_COLORS[params.value as string] || STAGE_COLORS['Prospecting'], 0.1),
                        color: STAGE_COLORS[params.value as string] || STAGE_COLORS['Prospecting'],
                        fontWeight: 600,
                        '& fieldset': { border: 'none' }
                    }}
                >
                    {Object.keys(STAGE_COLORS).map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                </Select>
            )
        },
        {
            field: 'amount', headerName: 'Amount', width: 130, align: 'right', headerAlign: 'right',
            valueFormatter: (value: any) => formatCurrency(value as number),
            renderCell: (params) => <Typography variant="body2" fontWeight={600}>{formatCurrency(params.value)}</Typography>
        },
        {
            field: 'expectedCloseDate', headerName: 'Expected Close', width: 140,
            valueFormatter: (value: any) => value ? new Date(value as string).toLocaleDateString() : 'N/A'
        },
        { field: 'ownerId', headerName: 'Owner ID', width: 120 },
        { field: 'forecastCategory', headerName: 'Forecast', width: 130 },
        {
            field: 'riskLevel', headerName: 'Risk', width: 110,
            renderCell: (params) => (
                <Chip
                    size="small"
                    label={params.value || 'Low'}
                    color={RISK_CHIP_COLORS[(params.value as string) || 'Low']}
                    sx={{ fontWeight: 600, height: 24 }}
                />
            )
        },
    ];

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box>
                    <Typography variant="h2">Opportunities</Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
                        Manage your sales pipeline
                    </Typography>
                </Box>
                <Button
                    variant="contained" startIcon={<AddIcon />}
                    onClick={() => setOpenDialog(true)}
                    sx={{ px: 3 }}
                >
                    New Opportunity
                </Button>
            </Box>

            {/* Search */}
            <Card sx={{ mb: 2.5 }}>
                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                    <TextField
                        fullWidth size="small" placeholder="Search opportunities..."
                        value={search} onChange={(e) => setSearch(e.target.value)}
                        InputProps={{
                            startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 20 }} /></InputAdornment>,
                        }}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                    />
                </CardContent>
            </Card>

            {/* Data Grid */}
            <Card>
                <Paper sx={{ height: 600, width: '100%' }}>
                    <DataGrid
                        rows={opportunities}
                        columns={columns}
                        loading={isLoading}
                        slots={{ toolbar: GridToolbar }}
                        slotProps={{ toolbar: { showQuickFilter: true } }}
                        initialState={{
                            pagination: { paginationModel: { pageSize: 15 } },
                            sorting: { sortModel: [{ field: 'amount', sort: 'desc' }] },
                        }}
                        pageSizeOptions={[15, 25, 50, 100]}
                        disableRowSelectionOnClick
                        rowHeight={60}
                        sx={{
                            border: 'none',
                            '& .MuiDataGrid-cell': { borderBottom: `1px solid ${theme.palette.divider}` },
                            '& .MuiDataGrid-columnHeaders': { backgroundColor: theme.palette.background.default },
                            '& .MuiDataGrid-toolbarContainer': { p: 1.5, borderBottom: `1px solid ${theme.palette.divider}` }
                        }}
                    />
                </Paper>
            </Card>

            {/* Create Dialog */}
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
                <DialogTitle sx={{ fontWeight: 700 }}>New Opportunity</DialogTitle>
                <DialogContent sx={{ pt: '16px !important' }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        <TextField label="Name" fullWidth value={formData.name}
                            onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} />
                        <TextField label="Amount ($)" fullWidth type="number" value={formData.amount}
                            onChange={e => setFormData(p => ({ ...p, amount: e.target.value }))} />
                        <FormControl fullWidth>
                            <InputLabel>Stage</InputLabel>
                            <Select value={formData.stage} label="Stage"
                                onChange={e => setFormData(p => ({ ...p, stage: e.target.value }))}>
                                {['Prospecting', 'Qualification', 'NeedsAnalysis', 'Proposal', 'Negotiation'].map(s => (
                                    <MenuItem key={s} value={s}>{s}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <TextField label="Expected Close Date" fullWidth type="date" InputLabelProps={{ shrink: true }}
                            value={formData.expectedCloseDate}
                            onChange={e => setFormData(p => ({ ...p, expectedCloseDate: e.target.value }))} />
                        <TextField label="Owner ID" fullWidth value={formData.ownerId}
                            onChange={e => setFormData(p => ({ ...p, ownerId: e.target.value }))} />
                        <TextField label="Account ID" fullWidth value={formData.accountId}
                            onChange={e => setFormData(p => ({ ...p, accountId: e.target.value }))} />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2.5 }}>
                    <Button onClick={() => setOpenDialog(false)} color="inherit">Cancel</Button>
                    <Button variant="contained" onClick={handleCreate} disabled={!formData.name || !formData.amount}>
                        Create Opportunity
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Pipeline Snackbar */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar(s => ({ ...s, open: false }))}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert severity={snackbar.severity} variant="filled" onClose={() => setSnackbar(s => ({ ...s, open: false }))}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
}
