import React, { useState } from 'react';
import {
    Box, Typography, Card, useTheme, alpha, Button, Skeleton, IconButton,
    TextField, InputAdornment, Dialog, DialogTitle, DialogContent,
    DialogActions, Chip, Avatar, Paper
} from '@mui/material';
import { DataGrid, GridColDef, GridToolbar } from '@mui/x-data-grid';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import PersonIcon from '@mui/icons-material/Person';
import StarIcon from '@mui/icons-material/Star';
import { useContacts, useCreateContact } from '../hooks/useData';

export default function ContactsPage() {
    const theme = useTheme();
    const [search, setSearch] = useState('');
    const [openDialog, setOpenDialog] = useState(false);
    const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '', phone: '', title: '', accountId: '', isPrimary: false });

    const { data, isLoading } = useContacts({ search, page: 1, pageSize: 50 });
    const createMutation = useCreateContact();
    const contacts = data?.data || [];

    const handleCreate = async () => {
        await createMutation.mutateAsync(formData);
        setOpenDialog(false);
        setFormData({ firstName: '', lastName: '', email: '', phone: '', title: '', accountId: '', isPrimary: false });
    };

    const columns: GridColDef[] = [
        {
            field: 'name', headerName: 'Name', flex: 1, minWidth: 200,
            valueGetter: (_, row) => `${row.firstName} ${row.lastName}`,
            renderCell: (params) => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar sx={{
                        width: 34, height: 34, fontSize: '0.8rem', fontWeight: 700,
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                        color: theme.palette.primary.main,
                    }}>
                        {params.row.firstName?.charAt(0)}{params.row.lastName?.charAt(0)}
                    </Avatar>
                    <Box>
                        <Typography variant="body2" fontWeight={600}>{params.row.firstName} {params.row.lastName}</Typography>
                    </Box>
                </Box>
            )
        },
        {
            field: 'email', headerName: 'Email', width: 220,
            renderCell: (params) => <Typography variant="body2">{params.value}</Typography>
        },
        {
            field: 'phone', headerName: 'Phone', width: 160,
            renderCell: (params) => <Typography variant="body2" color="text.secondary">{params.value || '—'}</Typography>
        },
        {
            field: 'title', headerName: 'Title', width: 180,
            renderCell: (params) => <Typography variant="body2" color="text.secondary">{params.value || '—'}</Typography>
        },
        {
            field: 'isPrimary', headerName: 'Primary', width: 100, align: 'center', headerAlign: 'center', type: 'boolean',
            renderCell: (params) => params.value ? <StarIcon sx={{ fontSize: 18, color: '#F59E0B' }} /> : null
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
                    <Typography variant="h2">Contacts</Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
                        Manage people at your accounts
                    </Typography>
                </Box>
                <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpenDialog(true)} sx={{ px: 3 }}>
                    New Contact
                </Button>
            </Box>

            <Card sx={{ mb: 2.5 }}>
                <Box sx={{ p: 2 }}>
                    <TextField
                        fullWidth size="small" placeholder="Search contacts..."
                        value={search} onChange={(e) => setSearch(e.target.value)}
                        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 20 }} /></InputAdornment> }}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                    />
                </Box>
            </Card>

            <Card>
                <Paper sx={{ height: 600, width: '100%' }}>
                    <DataGrid
                        rows={contacts}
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
                <DialogTitle sx={{ fontWeight: 700 }}>New Contact</DialogTitle>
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
                        <TextField label="Phone" fullWidth value={formData.phone}
                            onChange={e => setFormData(p => ({ ...p, phone: e.target.value }))} />
                        <TextField label="Title" fullWidth value={formData.title}
                            onChange={e => setFormData(p => ({ ...p, title: e.target.value }))} />
                        <TextField label="Account ID" fullWidth value={formData.accountId}
                            onChange={e => setFormData(p => ({ ...p, accountId: e.target.value }))} />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2.5 }}>
                    <Button onClick={() => setOpenDialog(false)} color="inherit">Cancel</Button>
                    <Button variant="contained" onClick={handleCreate} disabled={!formData.firstName || !formData.email}>
                        Create Contact
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
