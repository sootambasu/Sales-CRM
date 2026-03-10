import React, { useState } from 'react';
import {
    Box, Typography, Card, CardContent, Grid, useTheme, alpha, TextField,
    InputAdornment, Button, Skeleton, Dialog, DialogTitle, DialogContent,
    DialogActions, MenuItem, Select, FormControl, InputLabel, Chip, IconButton, Paper
} from '@mui/material';
import { DataGrid, GridColDef, GridToolbar } from '@mui/x-data-grid';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import BusinessIcon from '@mui/icons-material/Business';
import EditIcon from '@mui/icons-material/Edit';
import { useAccounts, useCreateAccount } from '../hooks/useData';

export default function AccountsPage() {
    const theme = useTheme();
    const [search, setSearch] = useState('');
    const [openDialog, setOpenDialog] = useState(false);
    const [formData, setFormData] = useState({ name: '', industry: '', type: 'Customer', website: '', phone: '', ownerId: '' });

    const { data, isLoading } = useAccounts({ search, page: 1, pageSize: 50 });
    const createMutation = useCreateAccount();

    const accounts = data?.data || [];

    const handleCreate = async () => {
        await createMutation.mutateAsync(formData);
        setOpenDialog(false);
        setFormData({ name: '', industry: '', type: 'Customer', website: '', phone: '', ownerId: '' });
    };

    const columns: GridColDef[] = [
        {
            field: 'name', headerName: 'Company', flex: 1, minWidth: 200,
            renderCell: (params) => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{
                        width: 36, height: 36, borderRadius: '10px',
                        bgcolor: alpha(theme.palette.primary.main, 0.08),
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: theme.palette.primary.main, fontWeight: 700, fontSize: '0.75rem',
                    }}>
                        {(params.value as string)?.charAt(0)?.toUpperCase()}
                    </Box>
                    <Typography variant="body2" fontWeight={600}>{params.value}</Typography>
                </Box>
            )
        },
        {
            field: 'industry', headerName: 'Industry', width: 160,
            renderCell: (params) => <Typography variant="body2">{params.value || '—'}</Typography>
        },
        {
            field: 'type', headerName: 'Type', width: 130,
            renderCell: (params) => <Chip label={params.value} size="small" variant="outlined" />
        },
        {
            field: 'website', headerName: 'Website', width: 220,
            renderCell: (params) => <Typography variant="body2" color="text.secondary">{params.value || '—'}</Typography>
        },
        {
            field: 'phone', headerName: 'Phone', width: 160,
            renderCell: (params) => <Typography variant="body2" color="text.secondary">{params.value || '—'}</Typography>
        },
        {
            field: 'actions', headerName: '', width: 70, sortable: false, filterable: false,
            renderCell: () => (
                <IconButton size="small"><EditIcon fontSize="small" /></IconButton>
            )
        },
    ];

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box>
                    <Typography variant="h2">Accounts</Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
                        Manage your company accounts
                    </Typography>
                </Box>
                <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpenDialog(true)} sx={{ px: 3 }}>
                    New Account
                </Button>
            </Box>

            <Card sx={{ mb: 2.5 }}>
                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                    <TextField
                        fullWidth size="small" placeholder="Search accounts..."
                        value={search} onChange={(e) => setSearch(e.target.value)}
                        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 20 }} /></InputAdornment> }}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                    />
                </CardContent>
            </Card>

            <Card>
                <Paper sx={{ height: 600, width: '100%' }}>
                    <DataGrid
                        rows={accounts}
                        columns={columns}
                        loading={isLoading}
                        slots={{ toolbar: GridToolbar }}
                        slotProps={{ toolbar: { showQuickFilter: true } }}
                        initialState={{
                            pagination: { paginationModel: { pageSize: 15 } },
                            sorting: { sortModel: [{ field: 'name', sort: 'asc' }] },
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

            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
                <DialogTitle sx={{ fontWeight: 700 }}>New Account</DialogTitle>
                <DialogContent sx={{ pt: '16px !important' }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        <TextField label="Company Name" fullWidth value={formData.name}
                            onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} />
                        <TextField label="Industry" fullWidth value={formData.industry}
                            onChange={e => setFormData(p => ({ ...p, industry: e.target.value }))} />
                        <FormControl fullWidth>
                            <InputLabel>Type</InputLabel>
                            <Select value={formData.type} label="Type"
                                onChange={e => setFormData(p => ({ ...p, type: e.target.value }))}>
                                {['Customer', 'Prospect', 'Partner', 'Competitor'].map(t => (
                                    <MenuItem key={t} value={t}>{t}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <TextField label="Website" fullWidth value={formData.website}
                            onChange={e => setFormData(p => ({ ...p, website: e.target.value }))} />
                        <TextField label="Phone" fullWidth value={formData.phone}
                            onChange={e => setFormData(p => ({ ...p, phone: e.target.value }))} />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2.5 }}>
                    <Button onClick={() => setOpenDialog(false)} color="inherit">Cancel</Button>
                    <Button variant="contained" onClick={handleCreate} disabled={!formData.name}>Create Account</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
