import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
    Box, Typography, Paper, FormControl, InputLabel, Select, MenuItem,
    Card, CardContent, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, Avatar, Chip, CircularProgress, Button,
    Grid
} from '@mui/material';
import {
    Security as SecurityIcon,
    AccountTree as AccountTreeIcon
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

const departments = [
    "All Departments",
    "Computer Engineering",
    "Civil Engineering",
    "Mechanical Engineering",
    "Electrical Engineering",
    "Electronics and Telecommunication",
    "Instrumentation and Control",
    "Information Technology",
    "Metallurgy and Materials Science",
    "Production Engineering and Industrial Management",
    "Planning Engineering",
    "Physics",
    "Chemistry",
    "Mathematics"
];

const SuperAdminDashboard = () => {
    const navigate = useNavigate();
    const token = useSelector((state: RootState) => state.auth.token);
    const [selectedDept, setSelectedDept] = useState('All Departments');
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState<any>(null);

    const headers = { Authorization: `Bearer ${token}` };

    const fetchStats = async (dept: string) => {
        setLoading(true);
        try {
            const response = await axios.get('/api/profile/summary', {
                headers,
                params: { department: dept }
            });
            setStats(response.data);
        } catch (error) {
            console.error("Error fetching stats:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats(selectedDept);
    }, [selectedDept]); // eslint-disable-line react-hooks/exhaustive-deps

    const StatCard = ({ title, value, color }: { title: string, value: number, color: string }) => (
        <Card sx={{ height: '100%', bgcolor: color, color: 'white' }}>
            <CardContent>
                <Typography variant="h4" component="div" fontWeight="bold">
                    {value || 0}
                </Typography>
                <Typography variant="subtitle1">
                    {title}
                </Typography>
            </CardContent>
        </Card>
    );

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Typography variant="h4" fontWeight="bold" color="primary">
                    Super Admin Dashboard
                </Typography>
                <FormControl sx={{ minWidth: 250 }}>
                    <InputLabel>Filter by Department</InputLabel>
                    <Select
                        value={selectedDept}
                        label="Filter by Department"
                        onChange={(e) => setSelectedDept(e.target.value)}
                    >
                        {departments.map((dept) => (
                            <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                        ))}
                    </Select>
                </FormControl>
            </Box>

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
                    <CircularProgress />
                </Box>
            ) : stats ? (
                <>
                    {/* Summary Cards */}
                    <Grid container spacing={3} sx={{ mb: 3 }}>
                        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                            <StatCard title="Total Faculty" value={stats.totalFaculty} color="#1976d2" />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                            <StatCard title="Ph.D. Holders" value={stats.phds} color="#2e7d32" />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                            <StatCard title="Regular Faculty" value={stats.regular} color="#ed6c02" />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                            <StatCard title="Professors" value={stats.professors} color="#9c27b0" />
                        </Grid>
                    </Grid>

                    {/* Quick Access Portals */}
                    <Grid container spacing={2.5} sx={{ mb: 4 }}>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Card
                                elevation={2}
                                sx={{
                                    p: 1.5,
                                    cursor: 'pointer',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: 2,
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    bgcolor: '#f8fafc',
                                    transition: 'all 0.2s',
                                    '&:hover': { bgcolor: '#eff6ff', transform: 'translateY(-2px)', borderColor: '#0d1b4c' }
                                }}
                                onClick={() => navigate('/admin/authorities')}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Avatar sx={{ bgcolor: '#0d1b4c', width: 44, height: 44 }}>
                                        <SecurityIcon />
                                    </Avatar>
                                    <Box>
                                        <Typography variant="subtitle1" fontWeight="bold" color="#0d1b4c">
                                            Institutional Roles & Authorities
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            Assign VC, Registrar, Deans, HoDs & custom statutory positions
                                        </Typography>
                                    </Box>
                                </Box>
                                <Button size="small" variant="outlined" sx={{ borderColor: '#0d1b4c', color: '#0d1b4c' }}>
                                    Manage &rarr;
                                </Button>
                            </Card>
                        </Grid>

                        <Grid size={{ xs: 12, md: 6 }}>
                            <Card
                                elevation={2}
                                sx={{
                                    p: 1.5,
                                    cursor: 'pointer',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: 2,
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    bgcolor: '#f8fafc',
                                    transition: 'all 0.2s',
                                    '&:hover': { bgcolor: '#f0fdf4', transform: 'translateY(-2px)', borderColor: '#2e7d32' }
                                }}
                                onClick={() => navigate('/admin/programs')}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Avatar sx={{ bgcolor: '#2e7d32', width: 44, height: 44 }}>
                                        <AccountTreeIcon />
                                    </Avatar>
                                    <Box>
                                        <Typography variant="subtitle1" fontWeight="bold" color="#2e7d32">
                                            Department Sub-Branches & Degrees
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            Configure nested UG/PG/PhD branches (e.g. Robotics, Thermal)
                                        </Typography>
                                    </Box>
                                </Box>
                                <Button size="small" variant="outlined" color="success">
                                    Configure &rarr;
                                </Button>
                            </Card>
                        </Grid>
                    </Grid>

                    {/* Detailed Table */}
                    <Paper sx={{ width: '100%', overflow: 'hidden' }}>
                        <Box sx={{ p: 2, bgcolor: '#f5f5f5' }}>
                            <Typography variant="h6">Faculty List - {selectedDept}</Typography>
                        </Box>
                        <TableContainer sx={{ maxHeight: 600 }}>
                            <Table stickyHeader>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Avatar</TableCell>
                                        <TableCell>Name</TableCell>
                                        <TableCell>Designation</TableCell>
                                        <TableCell>Department</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {stats.profiles && stats.profiles.length > 0 ? (
                                        stats.profiles.map((profile: any) => (
                                            <TableRow key={profile.id} hover>
                                                <TableCell>
                                                    <Avatar
                                                        src={profile.photoUrl ? (profile.photoUrl.startsWith('http') ? profile.photoUrl : `/${profile.photoUrl.replace(/^\/+/, '')}`) : undefined}
                                                        alt={profile.name}
                                                    >
                                                        {profile.name[0]}
                                                    </Avatar>
                                                </TableCell>
                                                <TableCell sx={{ fontWeight: 'bold' }}>{profile.name}</TableCell>
                                                <TableCell>{profile.designation}</TableCell>
                                                <TableCell>
                                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                                        <Chip label={profile.department} size="small" variant="outlined" />
                                                        {profile.isHOD && <Chip label="HOD" size="small" color="success" />}
                                                    </Box>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={4} align="center">No faculty found in this department</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </>
            ) : (
                <Typography>No Data Available</Typography>
            )}
        </Box>
    );
};

export default SuperAdminDashboard;
