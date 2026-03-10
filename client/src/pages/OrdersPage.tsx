import React, { useState } from 'react';
import {
    Box, Typography, Card, useTheme, alpha, Button, Skeleton,
    Dialog, DialogTitle, DialogContent, DialogActions, TextField,
    FormControl, InputLabel, Select, MenuItem, Chip, Paper
} from '@mui/material';
import { DataGrid, GridColDef, GridToolbar } from '@mui/x-data-grid';
import AddIcon from '@mui/icons-material/Add';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import { useOrders, useCreateOrder } from '../hooks/useData';

const STATUS_COLORS: Record<string, string> = {
    Draft: '#64748B', Submitted: '#2563EB', Approved: '#10B981',
    Fulfilled: '#7C3AED', Cancelled: '#EF4444',
};

const formatCurrency = (val: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(val);

export default function OrdersPage() {
    const theme = useTheme();
    const [openDialog, setOpenDialog] = useState(false);
    const [formData, setFormData] = useState({
        opportunityId: '', accountId: '', status: 'Draft', totalAmount: '', orderDate: '',
    });

    const { data, isLoading } = useOrders({ page: 1, pageSize: 50 });
    const createMutation = useCreateOrder();
    const orders = data?.data || [];

    const handleCreate = async () => {
        await createMutation.mutateAsync({
            ...formData,
            totalAmount: parseFloat(formData.totalAmount) || 0,
            orderDate: new Date(formData.orderDate).toISOString(),
        });
        setOpenDialog(false);
        setFormData({ opportunityId: '', accountId: '', status: 'Draft', totalAmount: '', orderDate: '' });
    };

    const columns: GridColDef[] = [
        {
            field: 'orderNumber', headerName: 'Order #', width: 150,
            renderCell: (params) => <Typography variant="body2" fontWeight={700} sx={{ fontFamily: 'monospace' }}>{params.value}</Typography>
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
            field: 'totalAmount', headerName: 'Amount', width: 130, align: 'right', headerAlign: 'right',
            valueFormatter: (value: any) => formatCurrency(value as number),
            renderCell: (params) => <Typography variant="body2" fontWeight={600}>{formatCurrency(params.value)}</Typography>
        },
        { field: 'orderDate', headerName: 'Order Date', width: 150, renderCell: (params) => <Typography variant="body2" color="text.secondary">{new Date(params.value as string).toLocaleDateString()}</Typography> },
        { field: 'createdAt', headerName: 'Created', width: 150, renderCell: (params) => <Typography variant="body2" color="text.secondary">{new Date(params.value as string).toLocaleDateString()}</Typography> },
    ];

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box>
                    <Typography variant="h2">Orders</Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
                        Manage closed-won deals and order fulfillment
                    </Typography>
                </Box>
                <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpenDialog(true)} sx={{ px: 3 }}>
                    New Order
                </Button>
            </Box>

            <Card>
                <Paper sx={{ height: 600, width: '100%' }}>
                    <DataGrid
                        rows={orders}
                        columns={columns}
                        loading={isLoading}
                        slots={{ toolbar: GridToolbar }}
                        slotProps={{ toolbar: { showQuickFilter: true } }}
                        initialState={{
                            pagination: { paginationModel: { pageSize: 15 } },
                            sorting: { sortModel: [{ field: 'orderDate', sort: 'desc' }] },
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
                <DialogTitle sx={{ fontWeight: 700 }}>New Order</DialogTitle>
                <DialogContent sx={{ pt: '16px !important' }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        <TextField label="Opportunity ID" fullWidth value={formData.opportunityId}
                            onChange={e => setFormData(p => ({ ...p, opportunityId: e.target.value }))} />
                        <TextField label="Account ID" fullWidth value={formData.accountId}
                            onChange={e => setFormData(p => ({ ...p, accountId: e.target.value }))} />
                        <TextField label="Total Amount ($)" fullWidth type="number" value={formData.totalAmount}
                            onChange={e => setFormData(p => ({ ...p, totalAmount: e.target.value }))} />
                        <FormControl fullWidth>
                            <InputLabel>Status</InputLabel>
                            <Select value={formData.status} label="Status"
                                onChange={e => setFormData(p => ({ ...p, status: e.target.value }))}>
                                {['Draft', 'Submitted', 'Approved', 'Fulfilled', 'Cancelled'].map(s => (
                                    <MenuItem key={s} value={s}>{s}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <TextField label="Order Date" fullWidth type="date" InputLabelProps={{ shrink: true }}
                            value={formData.orderDate}
                            onChange={e => setFormData(p => ({ ...p, orderDate: e.target.value }))} />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2.5 }}>
                    <Button onClick={() => setOpenDialog(false)} color="inherit">Cancel</Button>
                    <Button variant="contained" onClick={handleCreate} disabled={!formData.opportunityId || !formData.totalAmount}>
                        Create Order
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
