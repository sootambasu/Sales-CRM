import React, { useState } from 'react';
import {
    Box, Typography, Card, CardContent, useTheme, alpha, Chip, Button,
    Skeleton, IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
    TextField, FormControl, InputLabel, Select, MenuItem, Switch,
    FormControlLabel, Snackbar, Alert, Collapse, Paper
} from '@mui/material';
import { DataGrid, GridColDef, GridToolbar } from '@mui/x-data-grid';
import AddIcon from '@mui/icons-material/Add';
import EventNoteIcon from '@mui/icons-material/EventNote';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ScheduleIcon from '@mui/icons-material/Schedule';
import CallIcon from '@mui/icons-material/Call';
import EmailIcon from '@mui/icons-material/Email';
import GroupsIcon from '@mui/icons-material/Groups';
import { useActivities, useCreateActivity } from '../hooks/useData';

const ACTIVITY_ICONS: Record<string, React.ReactNode> = {
    Call: <CallIcon sx={{ fontSize: 16 }} />,
    Email: <EmailIcon sx={{ fontSize: 16 }} />,
    Meeting: <GroupsIcon sx={{ fontSize: 16 }} />,
    Task: <EventNoteIcon sx={{ fontSize: 16 }} />,
};

const STATUS_CONFIG: Record<string, { color: string; icon: React.ReactNode }> = {
    Pending: { color: '#F59E0B', icon: <ScheduleIcon sx={{ fontSize: 14 }} /> },
    Completed: { color: '#10B981', icon: <CheckCircleIcon sx={{ fontSize: 14 }} /> },
    Cancelled: { color: '#EF4444', icon: null },
};

export default function ActivitiesPage() {
    const theme = useTheme();
    const [openDialog, setOpenDialog] = useState(false);
    const [snackbar, setSnackbar] = useState<{ open: boolean; message: string }>({ open: false, message: '' });
    const [formData, setFormData] = useState({
        type: 'Call', subject: '', status: 'Planned', dueDate: '',
        notes: '', contactId: '', opportunityId: '', accountId: '', ownerId: '',
        createLead: false, leadFirstName: '', leadLastName: '', leadCompany: '',
    });

    const { data, isLoading } = useActivities({ page: 1, pageSize: 50 });
    const createMutation = useCreateActivity();

    const activities = data?.data || [];

    const handleCreate = async () => {
        const result: any = await createMutation.mutateAsync(formData);
        setOpenDialog(false);
        if (result?.createdLeadId) {
            setSnackbar({
                open: true,
                message: `Pipeline: Prospect auto-created (ID: ${result.createdLeadId.slice(0, 8)}...)`,
            });
        }
        setFormData({
            type: 'Call', subject: '', status: 'Planned', dueDate: '', notes: '',
            contactId: '', opportunityId: '', accountId: '', ownerId: '',
            createLead: false, leadFirstName: '', leadLastName: '', leadCompany: '',
        });
    };

    const columns: GridColDef[] = [
        {
            field: 'type', headerName: 'Type', width: 140,
            renderCell: (params) => (
                <Box sx={{
                    display: 'inline-flex', alignItems: 'center', gap: 0.75,
                    px: 1.5, py: 0.5, borderRadius: 2,
                    bgcolor: alpha(theme.palette.primary.main, 0.06),
                    color: theme.palette.primary.main,
                }}>
                    {ACTIVITY_ICONS[params.value as string] || <EventNoteIcon sx={{ fontSize: 16 }} />}
                    <Typography variant="body2" fontWeight={600}>{params.value}</Typography>
                </Box>
            )
        },
        { field: 'subject', headerName: 'Subject', flex: 1, minWidth: 200, renderCell: (params) => <Typography variant="body2" fontWeight={500}>{params.value}</Typography> },
        {
            field: 'status', headerName: 'Status', width: 140,
            renderCell: (params) => (
                <Chip
                    label={params.value as string} size="small"
                    icon={STATUS_CONFIG[params.value as string]?.icon as any}
                    sx={{
                        bgcolor: alpha(STATUS_CONFIG[params.value as string]?.color || '#64748B', 0.1),
                        color: STATUS_CONFIG[params.value as string]?.color || '#64748B',
                        fontWeight: 600, fontSize: '0.7rem',
                    }}
                />
            )
        },
        { field: 'dueDate', headerName: 'Due Date', width: 140, renderCell: (params) => <Typography variant="body2" color="text.secondary">{params.value ? new Date(params.value as string).toLocaleDateString() : '—'}</Typography> },
        { field: 'createdAt', headerName: 'Created', width: 140, renderCell: (params) => <Typography variant="body2" color="text.secondary">{new Date(params.value as string).toLocaleDateString()}</Typography> },
    ];

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box>
                    <Typography variant="h2">Activities</Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
                        Track calls, emails, meetings, and tasks
                    </Typography>
                </Box>
                <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpenDialog(true)} sx={{ px: 3 }}>
                    Log Activity
                </Button>
            </Box>

            <Card>
                <Paper sx={{ height: 600, width: '100%' }}>
                    <DataGrid
                        rows={activities}
                        columns={columns}
                        loading={isLoading}
                        slots={{ toolbar: GridToolbar }}
                        slotProps={{ toolbar: { showQuickFilter: true } }}
                        initialState={{
                            pagination: { paginationModel: { pageSize: 15 } },
                            sorting: { sortModel: [{ field: 'dueDate', sort: 'desc' }] },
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
                <DialogTitle sx={{ fontWeight: 700 }}>Log Activity</DialogTitle>
                <DialogContent sx={{ pt: '16px !important' }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        <FormControl fullWidth>
                            <InputLabel>Type</InputLabel>
                            <Select value={formData.type} label="Type"
                                onChange={e => setFormData(p => ({ ...p, type: e.target.value }))}>
                                {['Call', 'Email', 'Meeting', 'Task', 'Note', 'Demo', 'Proposal'].map(t => (
                                    <MenuItem key={t} value={t}>{t}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <TextField label="Subject" fullWidth value={formData.subject}
                            onChange={e => setFormData(p => ({ ...p, subject: e.target.value }))} />
                        <FormControl fullWidth>
                            <InputLabel>Status</InputLabel>
                            <Select value={formData.status} label="Status"
                                onChange={e => setFormData(p => ({ ...p, status: e.target.value }))}>
                                {['Planned', 'InProgress', 'Completed', 'Cancelled'].map(s => (
                                    <MenuItem key={s} value={s}>{s}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <TextField label="Due Date" fullWidth type="date" InputLabelProps={{ shrink: true }}
                            value={formData.dueDate}
                            onChange={e => setFormData(p => ({ ...p, dueDate: e.target.value }))} />
                        <TextField label="Account ID" fullWidth value={formData.accountId}
                            onChange={e => setFormData(p => ({ ...p, accountId: e.target.value }))} />
                        <TextField label="Owner ID" fullWidth value={formData.ownerId}
                            onChange={e => setFormData(p => ({ ...p, ownerId: e.target.value }))} />
                        <TextField label="Notes" fullWidth multiline rows={3} value={formData.notes}
                            onChange={e => setFormData(p => ({ ...p, notes: e.target.value }))} />

                        {/* Pipeline: Activity → Lead */}
                        <Collapse in={formData.status === 'Completed' && !formData.opportunityId}>
                            <Box sx={{
                                mt: 1, p: 2, borderRadius: 2,
                                border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                                bgcolor: alpha(theme.palette.primary.main, 0.03),
                            }}>
                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={formData.createLead}
                                            onChange={e => setFormData(p => ({ ...p, createLead: e.target.checked }))}
                                            color="primary"
                                        />
                                    }
                                    label={
                                        <Typography variant="body2" fontWeight={600}>
                                            🔗 Auto-Generate Lead from this Activity
                                        </Typography>
                                    }
                                />
                                <Collapse in={formData.createLead}>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
                                        <TextField label="Lead First Name" fullWidth size="small"
                                            value={formData.leadFirstName}
                                            onChange={e => setFormData(p => ({ ...p, leadFirstName: e.target.value }))} />
                                        <TextField label="Lead Last Name" fullWidth size="small"
                                            value={formData.leadLastName}
                                            onChange={e => setFormData(p => ({ ...p, leadLastName: e.target.value }))} />
                                        <TextField label="Associated Company" fullWidth size="small"
                                            value={formData.leadCompany}
                                            onChange={e => setFormData(p => ({ ...p, leadCompany: e.target.value }))} />
                                    </Box>
                                </Collapse>
                            </Box>
                        </Collapse>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2.5 }}>
                    <Button onClick={() => setOpenDialog(false)} color="inherit">Cancel</Button>
                    <Button variant="contained" onClick={handleCreate} disabled={!formData.subject}>Log Activity</Button>
                </DialogActions>
            </Dialog>

            {/* Pipeline Snackbar */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar({ open: false, message: '' })}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert severity="success" variant="filled" onClose={() => setSnackbar({ open: false, message: '' })}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
}
