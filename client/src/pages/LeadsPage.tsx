import React, { useState } from 'react';
import {
    Box, Typography, Card, useTheme, alpha, Button, Skeleton, IconButton,
    TextField, InputAdornment, Dialog, DialogTitle, DialogContent,
    DialogActions, Chip, MenuItem, Select, FormControl, InputLabel, Paper
} from '@mui/material';
import { DataGrid, GridColDef, GridToolbar } from '@mui/x-data-grid';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { useLeads, useCreateLead, useConvertLead } from '../hooks/useData';

const STATUS_COLORS: Record<string, string> = {
    New: '#2563EB', Contacted: '#7C3AED', Qualified: '#10B981',
    Unqualified: '#EF4444', Converted: '#F59E0B',
};

export default function LeadsPage() {
    const theme = useTheme();
    const [search, setSearch] = useState('');
    const [openDialog, setOpenDialog] = useState(false);
    const [convertDialog, setConvertDialog] = useState<string | null>(null);
    const [convertData, setConvertData] = useState({ oppName: '', oppAmount: '' });
    const [formData, setFormData] = useState({
        firstName: '', lastName: '', email: '', company: '', phone: '',
        source: 'Web', status: 'New', ownerId: '',
    });

    const { data, isLoading } = useLeads({ search, page: 1, pageSize: 50 });
    const createMutation = useCreateLead();
    const convertMutation = useConvertLead();
    const leads = data?.data || [];

    const handleCreate = async () => {
        await createMutation.mutateAsync(formData);
        setOpenDialog(false);
        setFormData({ firstName: '', lastName: '', email: '', company: '', phone: '', source: 'Web', status: 'New', ownerId: '' });
    };

    const handleConvert = async () => {
        if (!convertDialog) return;
        await convertMutation.mutateAsync({
            id: convertDialog,
            data: {
                oppName: convertData.oppName || undefined,
                oppAmount: convertData.oppAmount ? parseFloat(convertData.oppAmount) : undefined,
            },
        });
        setConvertDialog(null);
        setConvertData({ oppName: '', oppAmount: '' });
    };

    const columns: GridColDef[] = [
        {
            field: 'name', headerName: 'Name', flex: 1, minWidth: 200,
            valueGetter: (_, row) => `${row.firstName} ${row.lastName}`,
            renderCell: (params) => <Typography variant="body2" fontWeight={600}>{params.row.firstName} {params.row.lastName}</Typography>
        },
        { field: 'email', headerName: 'Email', width: 220, renderCell: (params) => <Typography variant="body2">{params.value}</Typography> },
        { field: 'company', headerName: 'Company', width: 200, renderCell: (params) => <Typography variant="body2">{params.value}</Typography> },
        {
            field: 'source', headerName: 'Source', width: 130,
            renderCell: (params) => <Chip label={params.value as string} size="small" variant="outlined" sx={{ fontSize: '0.7rem', fontWeight: 600 }} />
        },
        {
            field: 'status', headerName: 'Status', width: 140,
            renderCell: (params) => (
                <Chip
                    label={params.value as string} size="small"
                    sx={{
                        bgcolor: alpha(STATUS_COLORS[params.value as string] || '#64748B', 0.1),
                        color: STATUS_COLORS[params.value as string] || '#64748B',
                        fontWeight: 600, fontSize: '0.7rem',
                    }}
                />
            )
        },
        {
            field: 'actions', headerName: 'Actions', width: 90, sortable: false, filterable: false,
            renderCell: (params) => params.row.status !== 'Converted' ? (
                <IconButton
                    size="small" color="primary"
                    onClick={() => setConvertDialog(params.row.id)}
                    title="Convert to Account + Contact"
                >
                    <SwapHorizIcon fontSize="small" />
                </IconButton>
            ) : null
        },
    ];

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box>
                    <Typography variant="h2">Leads</Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
                        Capture and convert prospects into opportunities
                    </Typography>
                </Box>
                <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpenDialog(true)} sx={{ px: 3 }}>
                    New Lead
                </Button>
            </Box>

            <Card sx={{ mb: 2.5 }}>
                <Box sx={{ p: 2 }}>
                    <TextField
                        fullWidth size="small" placeholder="Search leads..."
                        value={search} onChange={(e) => setSearch(e.target.value)}
                        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 20 }} /></InputAdornment> }}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                    />
                </Box>
            </Card>

            <Card>
                <Paper sx={{ height: 600, width: '100%' }}>
                    <DataGrid
                        rows={leads}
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

            {/* Create Lead Dialog */}
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
                <DialogTitle sx={{ fontWeight: 700 }}>New Lead</DialogTitle>
                <DialogContent sx={{ pt: '16px !important' }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <TextField label="First Name" fullWidth value={formData.firstName}
                                onChange={e => setFormData(p => ({ ...p, firstName: e.target.value }))} />
                            <TextField label="Last Name" fullWidth value={formData.lastName}
                                onChange={e => setFormData(p => ({ ...p, lastName: e.target.value }))} />
                        </Box>
                        <TextField label="Email" fullWidth type="email" value={formData.email}
                            onChange={e => setFormData(p => ({ ...p, email: e.target.value }))} />
                        <TextField label="Company" fullWidth value={formData.company}
                            onChange={e => setFormData(p => ({ ...p, company: e.target.value }))} />
                        <TextField label="Phone" fullWidth value={formData.phone}
                            onChange={e => setFormData(p => ({ ...p, phone: e.target.value }))} />
                        <FormControl fullWidth>
                            <InputLabel>Source</InputLabel>
                            <Select value={formData.source} label="Source"
                                onChange={e => setFormData(p => ({ ...p, source: e.target.value }))}>
                                {['Web', 'Referral', 'Event', 'Cold', 'Inbound', 'Partner'].map(s => (
                                    <MenuItem key={s} value={s}>{s}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <TextField label="Owner ID" fullWidth value={formData.ownerId}
                            onChange={e => setFormData(p => ({ ...p, ownerId: e.target.value }))} />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2.5 }}>
                    <Button onClick={() => setOpenDialog(false)} color="inherit">Cancel</Button>
                    <Button variant="contained" onClick={handleCreate} disabled={!formData.firstName || !formData.email || !formData.company}>
                        Create Lead
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Convert Lead Dialog */}
            <Dialog open={!!convertDialog} onClose={() => setConvertDialog(null)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
                <DialogTitle sx={{ fontWeight: 700 }}>Convert Lead</DialogTitle>
                <DialogContent sx={{ pt: '16px !important' }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                        This will create an Account and Contact. Optionally create an Opportunity:
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        <TextField label="Opportunity Name (optional)" fullWidth value={convertData.oppName}
                            onChange={e => setConvertData(p => ({ ...p, oppName: e.target.value }))} />
                        <TextField label="Amount (optional)" fullWidth type="number" value={convertData.oppAmount}
                            onChange={e => setConvertData(p => ({ ...p, oppAmount: e.target.value }))} />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2.5 }}>
                    <Button onClick={() => setConvertDialog(null)} color="inherit">Cancel</Button>
                    <Button variant="contained" onClick={handleConvert} startIcon={<SwapHorizIcon />}>
                        Convert
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
