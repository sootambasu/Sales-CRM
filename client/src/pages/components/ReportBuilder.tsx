import React, { useState } from 'react';
import {
    Box, Typography, Button, TextField, MenuItem,
    Grid, Paper, Checkbox, FormControlLabel, FormGroup, useTheme
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';

interface ReportBuilderProps {
    onClose: () => void;
}

const AVAILABLE_OBJECTS = ['Opportunity', 'Account', 'Contact', 'Lead', 'Activity', 'Order'];
const OBJECT_FIELDS: Record<string, string[]> = {
    Opportunity: ['Name', 'Stage', 'Amount', 'Probability', 'CloseDate'],
    Account: ['Name', 'Industry', 'SubIndustry', 'Region'],
    Contact: ['FirstName', 'LastName', 'Email', 'Role'],
    Lead: ['FirstName', 'LastName', 'Status', 'LeadSource'],
    Activity: ['Subject', 'Type', 'Status', 'DueDate'],
    Order: ['OrderNumber', 'TotalAmount', 'Status', 'ContractStartDate'],
};

export default function ReportBuilder({ onClose }: ReportBuilderProps) {
    const theme = useTheme();
    const [name, setName] = useState('New Custom Report');
    const [baseObject, setBaseObject] = useState('Opportunity');
    const [selectedColumns, setSelectedColumns] = useState<string[]>(['Name', 'Stage', 'Amount']);

    const handleColumnToggle = (col: string) => {
        if (selectedColumns.includes(col)) {
            setSelectedColumns(selectedColumns.filter(c => c !== col));
        } else {
            setSelectedColumns([...selectedColumns, col]);
        }
    };

    const handleObjectChange = (obj: string) => {
        setBaseObject(obj);
        // auto-select first 3 fields of new object
        setSelectedColumns(OBJECT_FIELDS[obj].slice(0, 3));
    };

    return (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ p: 3, borderBottom: `1px solid ${theme.palette.divider}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <TextField
                        variant="standard"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        InputProps={{ disableUnderline: true, sx: { fontSize: '1.5rem', fontWeight: 600 } }}
                    />
                </Box>
                <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button variant="contained" color="primary" startIcon={<SaveIcon />} onClick={onClose}>Save Report</Button>
                    <Button variant="contained" color="success" startIcon={<PlayArrowIcon />}>Run Report</Button>
                </Box>
            </Box>

            <Grid container sx={{ flexGrow: 1 }}>
                {/* Right sidebar - Settings */}
                <Grid item xs={12} md={3} sx={{ borderRight: `1px solid ${theme.palette.divider}`, p: 3, bgcolor: theme.palette.background.default }}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Report Settings
                    </Typography>

                    <TextField
                        select
                        fullWidth
                        label="Base Object"
                        value={baseObject}
                        onChange={(e) => handleObjectChange(e.target.value)}
                        sx={{ mb: 4 }}
                    >
                        {AVAILABLE_OBJECTS.map(obj => (
                            <MenuItem key={obj} value={obj}>{obj}</MenuItem>
                        ))}
                    </TextField>

                    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Columns
                    </Typography>
                    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                        <FormGroup>
                            {OBJECT_FIELDS[baseObject].map(col => (
                                <FormControlLabel
                                    key={col}
                                    control={
                                        <Checkbox
                                            checked={selectedColumns.includes(col)}
                                            onChange={() => handleColumnToggle(col)}
                                            size="small"
                                        />
                                    }
                                    label={<Typography variant="body2">{col}</Typography>}
                                />
                            ))}
                        </FormGroup>
                    </Paper>
                </Grid>

                {/* Main panel - Preview */}
                <Grid item xs={12} md={9} sx={{ p: 3, bgcolor: theme.palette.background.paper, display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Preview
                    </Typography>

                    <Box sx={{ flexGrow: 1, border: `1px dashed ${theme.palette.divider}`, borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Box sx={{ textAlign: 'center' }}>
                            <Typography variant="body1" color="text.secondary">
                                Grid Preview: {baseObject}
                            </Typography>
                            <Typography variant="body2" color="text.primary" sx={{ mt: 1 }}>
                                Columns: {selectedColumns.join(', ')}
                            </Typography>
                        </Box>
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
}
