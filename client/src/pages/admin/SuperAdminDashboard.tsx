import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
    Box, Typography, Paper, FormControl, InputLabel, Select, MenuItem,
    Card, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, Avatar, Chip, CircularProgress, Button,
    Grid, Breadcrumbs, Alert
} from '@mui/material';
import {
    Security as SecurityIcon,
    AccountTree as AccountTreeIcon,
    Apartment as ApartmentIcon,
    People as PeopleIcon,
    School as SchoolIcon,
    Science as ScienceIcon,
    ArrowBack as ArrowBackIcon,
    ArrowForward as ArrowForwardIcon,
    Engineering as EngineeringIcon,
    CheckCircleOutline as RegularIcon,
    AccessTime as ContractIcon,
    PrecisionManufacturing as PrecisionManufacturingIcon,
    Computer as ComputerIcon,
    Domain as DomainIcon,
    ElectricBolt as ElectricBoltIcon,
    Sensors as SensorsIcon,
    Speed as SpeedIcon,
    Lan as LanIcon,
    Layers as LayersIcon,
    Factory as FactoryIcon,
    DesignServices as DesignServicesIcon,
    Calculate as CalculateIcon,
    Biotech as BiotechIcon,
    Person as PersonIcon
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

// Helper to provide unique, rich department color themes and gradients matching institutional palette
const getDepartmentMeta = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('mechanical')) return {
        icon: <PrecisionManufacturingIcon fontSize="small" />,
        primaryColor: '#1E6091',
        gradient: 'linear-gradient(135deg, #1E6091 0%, #1A75D2 100%)',
        accentColor: '#BAE6FD',
        border: 'rgba(255, 255, 255, 0.2)'
    };
    if (n.includes('computer')) return {
        icon: <ComputerIcon fontSize="small" />,
        primaryColor: '#52677B',
        gradient: 'linear-gradient(135deg, #52677B 0%, #4A5568 100%)',
        accentColor: '#E2E8F0',
        border: 'rgba(255, 255, 255, 0.2)'
    };
    if (n.includes('civil')) return {
        icon: <DomainIcon fontSize="small" />,
        primaryColor: '#8D6E63',
        gradient: 'linear-gradient(135deg, #8D6E63 0%, #A0522D 100%)',
        accentColor: '#FED7AA',
        border: 'rgba(255, 255, 255, 0.2)'
    };
    if (n.includes('electrical')) return {
        icon: <ElectricBoltIcon fontSize="small" />,
        primaryColor: '#7E57C2',
        gradient: 'linear-gradient(135deg, #7E57C2 0%, #6B46C1 100%)',
        accentColor: '#DDD6FE',
        border: 'rgba(255, 255, 255, 0.2)'
    };
    if (n.includes('telecom') || n.includes('electronics')) return {
        icon: <SensorsIcon fontSize="small" />,
        primaryColor: '#9E3A5A',
        gradient: 'linear-gradient(135deg, #9E3A5A 0%, #B91C1C 100%)',
        accentColor: '#FECDD3',
        border: 'rgba(255, 255, 255, 0.2)'
    };
    if (n.includes('information')) return {
        icon: <LanIcon fontSize="small" />,
        primaryColor: '#4A4E69',
        gradient: 'linear-gradient(135deg, #4A4E69 0%, #312E81 100%)',
        accentColor: '#C7D2FE',
        border: 'rgba(255, 255, 255, 0.2)'
    };
    if (n.includes('instrumentation')) return {
        icon: <SpeedIcon fontSize="small" />,
        primaryColor: '#0D9488',
        gradient: 'linear-gradient(135deg, #0D9488 0%, #007A78 100%)',
        accentColor: '#99F6E4',
        border: 'rgba(255, 255, 255, 0.2)'
    };
    if (n.includes('metallurgy')) return {
        icon: <LayersIcon fontSize="small" />,
        primaryColor: '#B45309',
        gradient: 'linear-gradient(135deg, #B45309 0%, #92400E 100%)',
        accentColor: '#FDE68A',
        border: 'rgba(255, 255, 255, 0.2)'
    };
    if (n.includes('production')) return {
        icon: <FactoryIcon fontSize="small" />,
        primaryColor: '#065F46',
        gradient: 'linear-gradient(135deg, #065F46 0%, #047857 100%)',
        accentColor: '#A7F3D0',
        border: 'rgba(255, 255, 255, 0.2)'
    };
    if (n.includes('planning')) return {
        icon: <DesignServicesIcon fontSize="small" />,
        primaryColor: '#334155',
        gradient: 'linear-gradient(135deg, #334155 0%, #1E293B 100%)',
        accentColor: '#CBD5E1',
        border: 'rgba(255, 255, 255, 0.2)'
    };
    if (n.includes('mathematics')) return {
        icon: <CalculateIcon fontSize="small" />,
        primaryColor: '#9D174D',
        gradient: 'linear-gradient(135deg, #9D174D 0%, #831843 100%)',
        accentColor: '#FBCFE8',
        border: 'rgba(255, 255, 255, 0.2)'
    };
    if (n.includes('physics')) return {
        icon: <ScienceIcon fontSize="small" />,
        primaryColor: '#4338CA',
        gradient: 'linear-gradient(135deg, #4338CA 0%, #3730A3 100%)',
        accentColor: '#C7D2FE',
        border: 'rgba(255, 255, 255, 0.2)'
    };
    if (n.includes('chemistry')) return {
        icon: <BiotechIcon fontSize="small" />,
        primaryColor: '#0E7490',
        gradient: 'linear-gradient(135deg, #0E7490 0%, #155E75 100%)',
        accentColor: '#BAE6FD',
        border: 'rgba(255, 255, 255, 0.2)'
    };
    return {
        icon: <ApartmentIcon fontSize="small" />,
        primaryColor: '#0D1B4C',
        gradient: 'linear-gradient(135deg, #0D1B4C 0%, #1E3A8A 100%)',
        accentColor: '#93C5FD',
        border: 'rgba(255, 255, 255, 0.2)'
    };
};

const SuperAdminDashboard = () => {
    const navigate = useNavigate();
    const token = useSelector((state: RootState) => state.auth.token);
    const [selectedDept, setSelectedDept] = useState('All Departments');
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    const headers = { Authorization: `Bearer ${token}` };

    const fetchStats = async (dept: string) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get('/api/profile/summary', {
                headers,
                params: { department: dept }
            });
            setStats(response.data);
        } catch (err: any) {
            console.error("Error fetching stats:", err);
            setError(err?.response?.data?.message || "Failed to load dashboard statistics.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats(selectedDept);
    }, [selectedDept]); // eslint-disable-line react-hooks/exhaustive-deps

    const isAllDepartments = selectedDept === 'All Departments';
    const deptDetail = stats?.departmentDetail;
    const uniSummary = stats?.universitySummary;
    const deptCards = stats?.departmentCards || [];

    return (
        <Box sx={{ pb: 6 }}>
            {/* 1. EXECUTIVE WELCOME BANNER WITH SUBTLE GRADIENT */}
            <Box sx={{
                background: 'linear-gradient(135deg, #0d1b4c 0%, #1e3a8a 55%, #2563eb 100%)',
                borderRadius: 3.5,
                p: { xs: 2.5, md: 3.5 },
                color: '#ffffff',
                boxShadow: '0 10px 25px -5px rgba(13, 27, 76, 0.25)',
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' },
                justifyContent: 'space-between',
                alignItems: { xs: 'flex-start', md: 'center' },
                gap: 2.5,
                mb: 3.5,
                position: 'relative',
                overflow: 'hidden'
            }}>
                {/* Decorative Background Accents */}
                <Box sx={{
                    position: 'absolute',
                    top: -50,
                    right: -30,
                    width: 220,
                    height: 220,
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 70%)',
                    pointerEvents: 'none'
                }} />

                <Box sx={{ zIndex: 1, display: 'flex', alignItems: 'center', gap: 2.5 }}>
                    <Avatar sx={{
                        bgcolor: 'rgba(255, 255, 255, 0.15)',
                        backdropFilter: 'blur(10px)',
                        width: 58,
                        height: 58,
                        border: '1.5px solid rgba(255, 255, 255, 0.3)',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                    }}>
                        <SchoolIcon sx={{ fontSize: 32, color: '#ffffff' }} />
                    </Avatar>
                    <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, flexWrap: 'wrap', mb: 0.5 }}>
                            <Typography variant="h5" fontWeight="800" sx={{ letterSpacing: '-0.3px', color: '#ffffff' }}>
                                COEP Technological University
                            </Typography>
                            <Chip
                                label="Executive Analytics Portal"
                                size="small"
                                sx={{
                                    bgcolor: 'rgba(255, 255, 255, 0.2)',
                                    color: '#ffffff',
                                    fontWeight: 700,
                                    fontSize: '0.75rem',
                                    backdropFilter: 'blur(6px)',
                                    border: '1px solid rgba(255, 255, 255, 0.3)'
                                }}
                            />
                        </Box>
                        <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.85)', maxWidth: 650, fontSize: '0.875rem' }}>
                            Unified academic metrics, faculty governance, laboratory infrastructure, and departmental drill-down intelligence.
                        </Typography>
                    </Box>
                </Box>

                {/* Filter by Department dropdown integrated cleanly in top bar */}
                <Box sx={{ zIndex: 1, minWidth: { xs: '100%', sm: 280 } }}>
                    <FormControl fullWidth size="small" sx={{
                        bgcolor: '#ffffff',
                        borderRadius: 2,
                        boxShadow: '0 4px 14px rgba(0,0,0,0.12)',
                        '& .MuiOutlinedInput-notchedOutline': { borderColor: 'transparent' },
                        '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#93c5fd' }
                    }}>
                        <InputLabel id="dept-filter-label" sx={{ fontWeight: 600, color: '#475569' }}>
                            Filter by Department
                        </InputLabel>
                        <Select
                            labelId="dept-filter-label"
                            value={selectedDept}
                            label="Filter by Department"
                            onChange={(e) => setSelectedDept(e.target.value)}
                            sx={{ fontWeight: 700, color: '#0d1b4c' }}
                        >
                            {departments.map((dept) => (
                                <MenuItem key={dept} value={dept} sx={{ fontWeight: dept === selectedDept ? 700 : 500 }}>
                                    {dept}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Box>
            </Box>

            {loading && !stats ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
                    <CircularProgress />
                </Box>
            ) : stats ? (
                <>
                    {/* VIEW 1: TOP-LEVEL UNIVERSITY SUMMARY & DEPARTMENT CARDS GRID */}
                    {isAllDepartments ? (
                        <>
                            {/* TOP METRIC SUMMARY CARDS MODERNIZATION */}
                            <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
                                {/* Card 1: Total Departments */}
                                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                                    <Card sx={{
                                        p: 2.5,
                                        borderRadius: 3,
                                        background: 'linear-gradient(180deg, #f0f7ff 0%, #ffffff 100%)',
                                        border: '1.5px solid #bfdbfe',
                                        boxShadow: '0 2px 10px rgba(29, 78, 216, 0.05)',
                                        transition: 'all 0.25s ease-in-out',
                                        '&:hover': {
                                            transform: 'translateY(-3px)',
                                            boxShadow: '0 12px 24px -5px rgba(29, 78, 216, 0.12)',
                                            borderColor: '#93c5fd'
                                        }
                                    }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <Box>
                                                <Typography variant="caption" fontWeight="700" sx={{ color: '#1e40af', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                                                    Total Departments
                                                </Typography>
                                                <Typography variant="h3" fontWeight="800" sx={{ color: '#0d1b4c', my: 0.8, letterSpacing: '-0.5px' }}>
                                                    {uniSummary?.totalDepartments ?? 13}
                                                </Typography>
                                                <Chip
                                                    label="13 Academic Disciplines"
                                                    size="small"
                                                    sx={{ bgcolor: '#dbeafe', color: '#1e40af', fontWeight: 700, fontSize: '0.72rem' }}
                                                />
                                            </Box>
                                            <Avatar sx={{ bgcolor: '#dbeafe', color: '#1d4ed8', width: 50, height: 50, borderRadius: 2.5 }}>
                                                <ApartmentIcon fontSize="medium" />
                                            </Avatar>
                                        </Box>
                                    </Card>
                                </Grid>

                                {/* Card 2: Total Faculty */}
                                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                                    <Card sx={{
                                        p: 2.5,
                                        borderRadius: 3,
                                        background: 'linear-gradient(180deg, #f0fdf4 0%, #ffffff 100%)',
                                        border: '1.5px solid #bbf7d0',
                                        boxShadow: '0 2px 10px rgba(21, 128, 61, 0.05)',
                                        transition: 'all 0.25s ease-in-out',
                                        '&:hover': {
                                            transform: 'translateY(-3px)',
                                            boxShadow: '0 12px 24px -5px rgba(21, 128, 61, 0.12)',
                                            borderColor: '#86efac'
                                        }
                                    }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <Box>
                                                <Typography variant="caption" fontWeight="700" sx={{ color: '#15803d', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                                                    Total Faculty
                                                </Typography>
                                                <Typography variant="h3" fontWeight="800" sx={{ color: '#0d1b4c', my: 0.8, letterSpacing: '-0.5px' }}>
                                                    {uniSummary?.totalFaculty ?? stats.totalFaculty ?? 0}
                                                </Typography>
                                                <Chip
                                                    label={`${uniSummary?.totalRegularFaculty ?? stats.regular ?? 0} Regular | ${uniSummary?.totalContractFaculty ?? stats.contract ?? 0} Contractual`}
                                                    size="small"
                                                    sx={{ bgcolor: '#dcfce7', color: '#166534', fontWeight: 700, fontSize: '0.72rem' }}
                                                />
                                            </Box>
                                            <Avatar sx={{ bgcolor: '#dcfce7', color: '#15803d', width: 50, height: 50, borderRadius: 2.5 }}>
                                                <PeopleIcon fontSize="medium" />
                                            </Avatar>
                                        </Box>
                                    </Card>
                                </Grid>

                                {/* Card 3: Total Non-Teaching Staff */}
                                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                                    <Card sx={{
                                        p: 2.5,
                                        borderRadius: 3,
                                        background: 'linear-gradient(180deg, #fff7ed 0%, #ffffff 100%)',
                                        border: '1.5px solid #fed7aa',
                                        boxShadow: '0 2px 10px rgba(194, 65, 12, 0.05)',
                                        transition: 'all 0.25s ease-in-out',
                                        '&:hover': {
                                            transform: 'translateY(-3px)',
                                            boxShadow: '0 12px 24px -5px rgba(194, 65, 12, 0.12)',
                                            borderColor: '#fdba74'
                                        }
                                    }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <Box>
                                                <Typography variant="caption" fontWeight="700" sx={{ color: '#c2410c', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                                                    Non-Teaching Staff
                                                </Typography>
                                                <Typography variant="h3" fontWeight="800" sx={{ color: '#0d1b4c', my: 0.8, letterSpacing: '-0.5px' }}>
                                                    {uniSummary?.totalNonTeachingStaff ?? 0}
                                                </Typography>
                                                <Chip
                                                    label="Technical & Lab Assistants"
                                                    size="small"
                                                    sx={{ bgcolor: '#ffedd5', color: '#9a3412', fontWeight: 700, fontSize: '0.72rem' }}
                                                />
                                            </Box>
                                            <Avatar sx={{ bgcolor: '#ffedd5', color: '#c2410c', width: 50, height: 50, borderRadius: 2.5 }}>
                                                <EngineeringIcon fontSize="medium" />
                                            </Avatar>
                                        </Box>
                                    </Card>
                                </Grid>

                                {/* Card 4: Total Enrolled Students */}
                                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                                    <Card sx={{
                                        p: 2.5,
                                        borderRadius: 3,
                                        background: 'linear-gradient(180deg, #faf5ff 0%, #ffffff 100%)',
                                        border: '1.5px solid #e9d5ff',
                                        boxShadow: '0 2px 10px rgba(126, 34, 206, 0.05)',
                                        transition: 'all 0.25s ease-in-out',
                                        '&:hover': {
                                            transform: 'translateY(-3px)',
                                            boxShadow: '0 12px 24px -5px rgba(126, 34, 206, 0.12)',
                                            borderColor: '#d8b4fe'
                                        }
                                    }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <Box>
                                                <Typography variant="caption" fontWeight="700" sx={{ color: '#7e22ce', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                                                    Enrolled Students
                                                </Typography>
                                                <Typography variant="h3" fontWeight="800" sx={{ color: '#0d1b4c', my: 0.8, letterSpacing: '-0.5px' }}>
                                                    {uniSummary?.totalEnrolledStudents ?? 0}
                                                </Typography>
                                                <Chip
                                                    label={`Active CAY (${uniSummary?.activeAcademicYear || stats?.activeAcademicYear || '2026-2027'})`}
                                                    size="small"
                                                    sx={{ bgcolor: '#f3e8ff', color: '#6b21a8', fontWeight: 700, fontSize: '0.72rem' }}
                                                />
                                            </Box>
                                            <Avatar sx={{ bgcolor: '#f3e8ff', color: '#7e22ce', width: 50, height: 50, borderRadius: 2.5 }}>
                                                <SchoolIcon fontSize="medium" />
                                            </Avatar>
                                        </Box>
                                    </Card>
                                </Grid>
                            </Grid>

                            {/* 3. QUICK ACTION WIDGETS BAR */}
                            <Grid container spacing={2.5} sx={{ mb: 4 }}>
                                <Grid size={{ xs: 12, md: 6 }}>
                                    <Paper
                                        elevation={0}
                                        onClick={() => navigate('/admin/authorities')}
                                        sx={{
                                            p: 2.2,
                                            cursor: 'pointer',
                                            borderRadius: 2.5,
                                            border: '1.5px solid #e2e8f0',
                                            bgcolor: '#ffffff',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            gap: 2,
                                            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                            '&:hover': {
                                                borderColor: '#0d1b4c',
                                                bgcolor: '#f8fafc',
                                                boxShadow: '0 6px 18px rgba(13, 27, 76, 0.08)',
                                                transform: 'translateY(-2px)'
                                            }
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Avatar sx={{
                                                bgcolor: '#0d1b4c',
                                                color: '#ffffff',
                                                width: 46,
                                                height: 46,
                                                borderRadius: 2,
                                                boxShadow: '0 4px 10px rgba(13, 27, 76, 0.25)'
                                            }}>
                                                <SecurityIcon />
                                            </Avatar>
                                            <Box>
                                                <Typography variant="subtitle2" fontWeight="800" sx={{ color: '#0d1b4c', letterSpacing: '-0.2px' }}>
                                                    Institutional Roles & Authorities
                                                </Typography>
                                                <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mt: 0.2 }}>
                                                    Assign VC, Registrar, Deans, HoDs & custom statutory positions
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            sx={{
                                                borderColor: '#0d1b4c',
                                                color: '#0d1b4c',
                                                fontWeight: 700,
                                                textTransform: 'none',
                                                borderRadius: 1.5,
                                                px: 2,
                                                whiteSpace: 'nowrap',
                                                '&:hover': { bgcolor: '#0d1b4c', color: '#ffffff', borderColor: '#0d1b4c' }
                                            }}
                                        >
                                            MANAGE &rarr;
                                        </Button>
                                    </Paper>
                                </Grid>

                                <Grid size={{ xs: 12, md: 6 }}>
                                    <Paper
                                        elevation={0}
                                        onClick={() => navigate('/admin/programs')}
                                        sx={{
                                            p: 2.2,
                                            cursor: 'pointer',
                                            borderRadius: 2.5,
                                            border: '1.5px solid #e2e8f0',
                                            bgcolor: '#ffffff',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            gap: 2,
                                            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                            '&:hover': {
                                                borderColor: '#16a34a',
                                                bgcolor: '#f8fafc',
                                                boxShadow: '0 6px 18px rgba(22, 163, 74, 0.08)',
                                                transform: 'translateY(-2px)'
                                            }
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Avatar sx={{
                                                bgcolor: '#16a34a',
                                                color: '#ffffff',
                                                width: 46,
                                                height: 46,
                                                borderRadius: 2,
                                                boxShadow: '0 4px 10px rgba(22, 163, 74, 0.25)'
                                            }}>
                                                <AccountTreeIcon />
                                            </Avatar>
                                            <Box>
                                                <Typography variant="subtitle2" fontWeight="800" sx={{ color: '#15803d', letterSpacing: '-0.2px' }}>
                                                    Department Sub-Branches & Degrees
                                                </Typography>
                                                <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mt: 0.2 }}>
                                                    Configure nested UG/PG/PhD branches (e.g. Robotics, Thermal)
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            color="success"
                                            sx={{
                                                fontWeight: 700,
                                                textTransform: 'none',
                                                borderRadius: 1.5,
                                                px: 2,
                                                whiteSpace: 'nowrap',
                                                '&:hover': { bgcolor: '#16a34a', color: '#ffffff' }
                                            }}
                                        >
                                            CONFIGURE &rarr;
                                        </Button>
                                    </Paper>
                                </Grid>
                            </Grid>

                            {/* Section Header */}
                            <Box sx={{ mb: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 1 }}>
                                <Box>
                                    <Typography variant="h5" fontWeight="800" sx={{ color: '#0d1b4c', letterSpacing: '-0.3px' }}>
                                        University Departments Overview
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Click on any department card to drill down into its academic branches, student counts, and laboratories.
                                    </Typography>
                                </Box>
                                <Chip
                                    label={`${deptCards.length} Active Departments`}
                                    size="small"
                                    sx={{ bgcolor: '#0d1b4c', color: '#ffffff', fontWeight: 700, borderRadius: 2 }}
                                />
                            </Box>

                            {/* DEPARTMENT CARDS GRID WITH RICH BACKGROUND COLOR FILLS */}
                            <Grid container spacing={2.5} sx={{ mb: 4 }}>
                                {deptCards.map((dept: any) => {
                                    const meta = getDepartmentMeta(dept.name);
                                    return (
                                        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={dept.name}>
                                            <Card
                                                elevation={0}
                                                onClick={() => setSelectedDept(dept.name)}
                                                sx={{
                                                    p: 2.5,
                                                    height: '100%',
                                                    cursor: 'pointer',
                                                    borderRadius: 3.5,
                                                    background: meta.gradient,
                                                    color: '#ffffff',
                                                    border: '1px solid rgba(255, 255, 255, 0.18)',
                                                    boxShadow: '0 8px 20px -4px rgba(0, 0, 0, 0.18)',
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    justifyContent: 'space-between',
                                                    position: 'relative',
                                                    overflow: 'hidden',
                                                    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                                                    '&:hover': {
                                                        transform: 'translateY(-4px)',
                                                        boxShadow: '0 16px 36px -4px rgba(0, 0, 0, 0.3)',
                                                        border: '1px solid rgba(255, 255, 255, 0.4)'
                                                    }
                                                }}
                                            >
                                                {/* Subtle decorative radial glow */}
                                                <Box sx={{
                                                    position: 'absolute',
                                                    top: -35,
                                                    right: -35,
                                                    width: 130,
                                                    height: 130,
                                                    borderRadius: '50%',
                                                    background: 'radial-gradient(circle, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 70%)',
                                                    pointerEvents: 'none'
                                                }} />

                                                <Box sx={{ position: 'relative', zIndex: 1 }}>
                                                    {/* Department Icon / Avatar Header & Branch Chip */}
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                                                        <Avatar sx={{
                                                            bgcolor: 'rgba(255, 255, 255, 0.2)',
                                                            color: '#ffffff',
                                                            width: 44,
                                                            height: 44,
                                                            borderRadius: 2.5,
                                                            backdropFilter: 'blur(8px)',
                                                            border: '1px solid rgba(255, 255, 255, 0.35)'
                                                        }}>
                                                            {meta.icon}
                                                        </Avatar>
                                                        <Chip
                                                            label={`${dept.totalBranches || 0} Branches`}
                                                            size="small"
                                                            sx={{
                                                                fontSize: '0.72rem',
                                                                bgcolor: 'rgba(255, 255, 255, 0.2)',
                                                                color: '#ffffff',
                                                                fontWeight: 700,
                                                                backdropFilter: 'blur(8px)',
                                                                border: '1px solid rgba(255, 255, 255, 0.35)'
                                                            }}
                                                        />
                                                    </Box>

                                                    {/* Department Name: Crisp White Text */}
                                                    <Typography
                                                        variant="h6"
                                                        fontWeight="800"
                                                        sx={{
                                                            color: '#ffffff',
                                                            lineHeight: 1.3,
                                                            mb: 1.8,
                                                            minHeight: 48,
                                                            letterSpacing: '-0.2px',
                                                            textShadow: '0 1px 2px rgba(0,0,0,0.25)'
                                                        }}
                                                    >
                                                        {dept.name}
                                                    </Typography>

                                                    {/* Dedicated HOD Profile & Photo Badge Area: Translucent Overlay Box */}
                                                    <Box sx={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 1.5,
                                                        p: 1.25,
                                                        mb: 2,
                                                        borderRadius: 2.5,
                                                        bgcolor: 'rgba(0, 0, 0, 0.2)',
                                                        backdropFilter: 'blur(10px)',
                                                        border: '1px solid rgba(255, 255, 255, 0.18)',
                                                        transition: 'all 0.2s'
                                                    }}>
                                                        <Avatar
                                                            src={dept.hod?.photoUrl ? (dept.hod.photoUrl.startsWith('http') ? dept.hod.photoUrl : `/${dept.hod.photoUrl.replace(/^\/+/, '')}`) : undefined}
                                                            alt={dept.hod?.name || 'HOD'}
                                                            sx={{
                                                                width: 44,
                                                                height: 44,
                                                                bgcolor: 'rgba(255, 255, 255, 0.25)',
                                                                color: '#ffffff',
                                                                fontWeight: 800,
                                                                fontSize: '0.85rem',
                                                                border: '2px solid rgba(255, 255, 255, 0.95)',
                                                                boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
                                                                flexShrink: 0
                                                            }}
                                                        >
                                                            {dept.hod?.isAssigned && dept.hod?.name
                                                                ? dept.hod.name.split(' ').filter(Boolean).map((n: string) => n[0]).slice(0, 2).join('').toUpperCase()
                                                                : <PersonIcon fontSize="small" />}
                                                        </Avatar>

                                                        <Box sx={{ minWidth: 0, flex: 1 }}>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.2 }}>
                                                                <Typography
                                                                    variant="caption"
                                                                    sx={{
                                                                        color: meta.accentColor || '#ffffff',
                                                                        fontWeight: 800,
                                                                        fontSize: '0.65rem',
                                                                        textTransform: 'uppercase',
                                                                        letterSpacing: '0.6px'
                                                                    }}
                                                                >
                                                                    Head of Department
                                                                </Typography>
                                                                {dept.hod?.isAssigned && (
                                                                    <Chip
                                                                        label="HoD"
                                                                        size="small"
                                                                        sx={{
                                                                            height: 16,
                                                                            fontSize: '0.6rem',
                                                                            fontWeight: 800,
                                                                            bgcolor: 'rgba(255, 255, 255, 0.25)',
                                                                            color: '#ffffff',
                                                                            border: '1px solid rgba(255, 255, 255, 0.4)',
                                                                            px: 0.3
                                                                        }}
                                                                    />
                                                                )}
                                                            </Box>

                                                            <Typography
                                                                variant="body2"
                                                                fontWeight="750"
                                                                sx={{
                                                                    color: '#ffffff',
                                                                    lineHeight: 1.2,
                                                                    whiteSpace: 'nowrap',
                                                                    overflow: 'hidden',
                                                                    textOverflow: 'ellipsis'
                                                                }}
                                                                title={dept.hod?.name}
                                                            >
                                                                {dept.hod?.isAssigned
                                                                    ? (dept.hod.name.toLowerCase().startsWith('dr') ? dept.hod.name : `Dr. ${dept.hod.name}`)
                                                                    : 'Position Vacant'}
                                                            </Typography>

                                                            <Typography
                                                                variant="caption"
                                                                sx={{
                                                                    color: 'rgba(255, 255, 255, 0.8)',
                                                                    display: 'block',
                                                                    lineHeight: 1.2,
                                                                    whiteSpace: 'nowrap',
                                                                    overflow: 'hidden',
                                                                    textOverflow: 'ellipsis',
                                                                    fontSize: '0.72rem'
                                                                }}
                                                                title={dept.hod?.designation || 'Head of Department'}
                                                            >
                                                                {dept.hod?.isAssigned ? (dept.hod?.designation || 'Head of Department') : 'HOD Appointment Pending'}
                                                            </Typography>
                                                        </Box>
                                                    </Box>

                                                    {/* Stat Metric Boxes (Faculty, Students, Labs): Crisp White Pill Containers */}
                                                    <Box sx={{
                                                        display: 'grid',
                                                        gridTemplateColumns: 'repeat(3, 1fr)',
                                                        gap: 1.2,
                                                        mb: 1.5
                                                    }}>
                                                        {/* Staff Pill */}
                                                        <Box sx={{
                                                            bgcolor: '#ffffff',
                                                            p: 1.2,
                                                            borderRadius: 2,
                                                            textAlign: 'center',
                                                            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.12)'
                                                        }}>
                                                            <Typography variant="h6" fontWeight="800" sx={{ color: '#0f172a', lineHeight: 1.1 }}>
                                                                {dept.totalStaff ?? dept.totalFaculty ?? 0}
                                                            </Typography>
                                                            <Typography variant="caption" sx={{ color: '#64748b', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase' }}>
                                                                Total Staff
                                                            </Typography>
                                                        </Box>

                                                        {/* Students Pill */}
                                                        <Box sx={{
                                                            bgcolor: '#ffffff',
                                                            p: 1.2,
                                                            borderRadius: 2,
                                                            textAlign: 'center',
                                                            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.12)'
                                                        }}>
                                                            <Typography variant="h6" fontWeight="800" sx={{ color: '#0f172a', lineHeight: 1.1 }}>
                                                                {dept.totalStudents}
                                                            </Typography>
                                                            <Typography variant="caption" sx={{ color: '#64748b', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase' }}>
                                                                Students
                                                            </Typography>
                                                        </Box>

                                                        {/* Labs Pill */}
                                                        <Box sx={{
                                                            bgcolor: '#ffffff',
                                                            p: 1.2,
                                                            borderRadius: 2,
                                                            textAlign: 'center',
                                                            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.12)'
                                                        }}>
                                                            <Typography variant="h6" fontWeight="800" sx={{ color: '#0f172a', lineHeight: 1.1 }}>
                                                                {dept.totalLabs}
                                                            </Typography>
                                                            <Typography variant="caption" sx={{ color: '#64748b', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase' }}>
                                                                Labs
                                                            </Typography>
                                                        </Box>
                                                    </Box>
                                                </Box>

                                                {/* Stylized Action Button */}
                                                <Button
                                                    size="small"
                                                    fullWidth
                                                    endIcon={<ArrowForwardIcon sx={{ fontSize: 16 }} />}
                                                    sx={{
                                                        position: 'relative',
                                                        zIndex: 1,
                                                        mt: 1.5,
                                                        textTransform: 'none',
                                                        fontWeight: 800,
                                                        fontSize: '0.8rem',
                                                        borderRadius: 2,
                                                        bgcolor: '#ffffff',
                                                        color: meta.primaryColor,
                                                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
                                                        py: 0.75,
                                                        '&:hover': {
                                                            bgcolor: '#f8fafc',
                                                            boxShadow: '0 4px 14px rgba(0, 0, 0, 0.22)',
                                                            transform: 'translateY(-1px)'
                                                        }
                                                    }}
                                                >
                                                    Explore Department
                                                </Button>
                                            </Card>
                                        </Grid>
                                    );
                                })}
                            </Grid>
                        </>
                    ) : (
                        /* VIEW 2: DRILL-DOWN DETAILED DEPARTMENT SUMMARY VIEW */
                        <Box sx={{ mb: 4 }}>
                            {/* Breadcrumb & Back Navigation */}
                            <Box sx={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 2,
                                mb: 3.5,
                                p: 2,
                                bgcolor: '#f8fafc',
                                borderRadius: 3,
                                border: '1px solid #e2e8f0'
                            }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Button
                                        variant="contained"
                                        startIcon={<ArrowBackIcon />}
                                        onClick={() => setSelectedDept('All Departments')}
                                        sx={{
                                            bgcolor: '#0d1b4c',
                                            color: '#ffffff',
                                            fontWeight: 700,
                                            textTransform: 'none',
                                            borderRadius: 2,
                                            boxShadow: 'none',
                                            px: 2.2,
                                            '&:hover': { bgcolor: '#1e293b' }
                                        }}
                                    >
                                        Back to All Departments Summary
                                    </Button>

                                    <Breadcrumbs aria-label="breadcrumb" sx={{ display: { xs: 'none', sm: 'block' } }}>
                                        <Typography
                                            sx={{ cursor: 'pointer', color: '#64748b', '&:hover': { color: '#0d1b4c' }, fontSize: '0.9rem', fontWeight: 500 }}
                                            onClick={() => setSelectedDept('All Departments')}
                                        >
                                            University Summary
                                        </Typography>
                                        <Typography color="text.primary" fontWeight="700" sx={{ fontSize: '0.9rem' }}>
                                            {selectedDept}
                                        </Typography>
                                    </Breadcrumbs>
                                </Box>

                                <Chip
                                    icon={<ApartmentIcon fontSize="small" />}
                                    label={selectedDept}
                                    color="primary"
                                    sx={{ fontWeight: 700, borderRadius: 2 }}
                                />
                            </Box>

                            {/* Department Executive Header & HOD Profile Card */}
                            {(() => {
                                const meta = getDepartmentMeta(selectedDept);
                                const hod = deptDetail?.hod;
                                return (
                                    <Card sx={{
                                        mb: 3.5,
                                        p: 3,
                                        borderRadius: 3.5,
                                        background: meta.gradient,
                                        color: '#ffffff',
                                        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.16)',
                                        border: '1px solid rgba(255, 255, 255, 0.2)',
                                        display: 'flex',
                                        flexDirection: { xs: 'column', md: 'row' },
                                        justifyContent: 'space-between',
                                        alignItems: { xs: 'flex-start', md: 'center' },
                                        gap: 2.5,
                                        position: 'relative',
                                        overflow: 'hidden'
                                    }}>
                                        {/* Subtle decorative radial glow */}
                                        <Box sx={{
                                            position: 'absolute',
                                            top: -40,
                                            right: -40,
                                            width: 180,
                                            height: 180,
                                            borderRadius: '50%',
                                            background: 'radial-gradient(circle, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 70%)',
                                            pointerEvents: 'none'
                                        }} />

                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, position: 'relative', zIndex: 1 }}>
                                            <Avatar sx={{
                                                bgcolor: 'rgba(255, 255, 255, 0.2)',
                                                color: '#ffffff',
                                                width: 56,
                                                height: 56,
                                                borderRadius: 2.5,
                                                backdropFilter: 'blur(8px)',
                                                border: '1px solid rgba(255, 255, 255, 0.35)'
                                            }}>
                                                {meta.icon}
                                            </Avatar>
                                            <Box>
                                                <Typography variant="h5" fontWeight="800" sx={{ color: '#ffffff', letterSpacing: '-0.3px', textShadow: '0 1px 2px rgba(0,0,0,0.2)' }}>
                                                    {selectedDept}
                                                </Typography>
                                                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.85)' }}>
                                                    Departmental Operations, Academic Programs & Infrastructure Analytics
                                                </Typography>
                                            </Box>
                                        </Box>

                                        {/* HOD Profile Area */}
                                        <Box sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 1.8,
                                            p: 1.5,
                                            borderRadius: 2.5,
                                            bgcolor: 'rgba(0, 0, 0, 0.2)',
                                            backdropFilter: 'blur(10px)',
                                            border: '1px solid rgba(255, 255, 255, 0.2)',
                                            minWidth: { xs: '100%', sm: 300 },
                                            position: 'relative',
                                            zIndex: 1
                                        }}>
                                            <Avatar
                                                src={hod?.photoUrl ? (hod.photoUrl.startsWith('http') ? hod.photoUrl : `/${hod.photoUrl.replace(/^\/+/, '')}`) : undefined}
                                                alt={hod?.name || 'HOD'}
                                                sx={{
                                                    width: 48,
                                                    height: 48,
                                                    bgcolor: 'rgba(255, 255, 255, 0.25)',
                                                    color: '#ffffff',
                                                    fontWeight: 800,
                                                    fontSize: '0.9rem',
                                                    border: '2px solid rgba(255, 255, 255, 0.95)',
                                                    boxShadow: '0 2px 8px rgba(0,0,0,0.25)'
                                                }}
                                            >
                                                {hod?.isAssigned && hod?.name
                                                    ? hod.name.split(' ').filter(Boolean).map((n: string) => n[0]).slice(0, 2).join('').toUpperCase()
                                                    : <PersonIcon />}
                                            </Avatar>
                                            <Box>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                                                    <Typography variant="caption" sx={{ color: meta.accentColor || '#ffffff', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                                                        Head of Department
                                                    </Typography>
                                                    {hod?.isAssigned && (
                                                        <Chip
                                                            label="Active HoD"
                                                            size="small"
                                                            sx={{
                                                                height: 16,
                                                                fontSize: '0.62rem',
                                                                fontWeight: 800,
                                                                bgcolor: 'rgba(255, 255, 255, 0.25)',
                                                                color: '#ffffff',
                                                                border: '1px solid rgba(255, 255, 255, 0.4)'
                                                            }}
                                                        />
                                                    )}
                                                </Box>
                                                <Typography variant="subtitle2" fontWeight="800" sx={{ color: '#ffffff', lineHeight: 1.2 }}>
                                                    {hod?.isAssigned ? (hod.name.toLowerCase().startsWith('dr') ? hod.name : `Dr. ${hod.name}`) : 'Position Vacant'}
                                                </Typography>
                                                <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.8)', display: 'block' }}>
                                                    {hod?.isAssigned ? (hod.designation || 'Head of Department') : 'HOD Appointment Pending'}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </Card>
                                );
                            })()}

                            {/* Department Detailed Analytics Sections */}
                            {/* SECTION A: Faculty & Staff Metrics */}
                            <Box sx={{ mb: 4 }}>
                                <Typography variant="h6" fontWeight="800" sx={{ color: '#0d1b4c', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <PeopleIcon sx={{ color: '#1976d2' }} />
                                    A. Faculty & Staff Metrics
                                </Typography>

                                <Grid container spacing={2.5}>
                                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                                        <Card sx={{
                                            p: 2.5,
                                            borderRadius: 3,
                                            bgcolor: '#ffffff',
                                            border: '1px solid #e2e8f0',
                                            borderLeft: '5px solid #1976d2'
                                        }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                                                <Avatar sx={{ bgcolor: '#eff6ff', color: '#1976d2', width: 36, height: 36 }}>
                                                    <RegularIcon fontSize="small" />
                                                </Avatar>
                                                <Typography variant="body2" color="text.secondary" fontWeight="600">
                                                    Regular Faculty
                                                </Typography>
                                            </Box>
                                            <Typography variant="h4" fontWeight="800" sx={{ color: '#0d1b4c' }}>
                                                {deptDetail?.regularFaculty ?? 0}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                Permanent Sanctioned Posts
                                            </Typography>
                                        </Card>
                                    </Grid>

                                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                                        <Card sx={{
                                            p: 2.5,
                                            borderRadius: 3,
                                            bgcolor: '#ffffff',
                                            border: '1px solid #e2e8f0',
                                            borderLeft: '5px solid #f59e0b'
                                        }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                                                <Avatar sx={{ bgcolor: '#fef3c7', color: '#d97706', width: 36, height: 36 }}>
                                                    <ContractIcon fontSize="small" />
                                                </Avatar>
                                                <Typography variant="body2" color="text.secondary" fontWeight="600">
                                                    Contractual / Ad-hoc
                                                </Typography>
                                            </Box>
                                            <Typography variant="h4" fontWeight="800" sx={{ color: '#0d1b4c' }}>
                                                {deptDetail?.contractFaculty ?? 0}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                Contractual & Visiting Faculty
                                            </Typography>
                                        </Card>
                                    </Grid>

                                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                                        <Card sx={{
                                            p: 2.5,
                                            borderRadius: 3,
                                            bgcolor: '#ffffff',
                                            border: '1px solid #e2e8f0',
                                            borderLeft: '5px solid #ea580c'
                                        }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                                                <Avatar sx={{ bgcolor: '#ffedd5', color: '#ea580c', width: 36, height: 36 }}>
                                                    <EngineeringIcon fontSize="small" />
                                                </Avatar>
                                                <Typography variant="body2" color="text.secondary" fontWeight="600">
                                                    Non-Teaching / Technical
                                                </Typography>
                                            </Box>
                                            <Typography variant="h4" fontWeight="800" sx={{ color: '#0d1b4c' }}>
                                                {deptDetail?.nonTeachingStaff ?? 0}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                Lab Assistants, Tech & Staff
                                            </Typography>
                                        </Card>
                                    </Grid>

                                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                                        <Card sx={{
                                            p: 2.5,
                                            borderRadius: 3,
                                            bgcolor: '#ffffff',
                                            border: '1px solid #e2e8f0',
                                            borderLeft: '5px solid #16a34a'
                                        }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                                                <Avatar sx={{ bgcolor: '#dcfce7', color: '#16a34a', width: 36, height: 36 }}>
                                                    <PeopleIcon fontSize="small" />
                                                </Avatar>
                                                <Typography variant="body2" color="text.secondary" fontWeight="600">
                                                    Total Staff
                                                </Typography>
                                            </Box>
                                            <Typography variant="h4" fontWeight="800" sx={{ color: '#0d1b4c' }}>
                                                {deptDetail?.totalStaff ?? ((deptDetail?.regularFaculty ?? 0) + (deptDetail?.contractFaculty ?? 0) + (deptDetail?.nonTeachingStaff ?? 0))}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {(deptDetail?.regularFaculty ?? 0) + (deptDetail?.contractFaculty ?? 0)} Teaching • {deptDetail?.nonTeachingStaff ?? 0} Non-Teaching • {deptDetail?.phds ?? 0} Ph.D.
                                            </Typography>
                                        </Card>
                                    </Grid>
                                </Grid>
                            </Box>

                            {/* SECTION B: Academic Branches & Student Breakdown */}
                            <Box sx={{ mb: 4 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                        <Typography variant="h6" fontWeight="800" sx={{ color: '#0d1b4c', display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <SchoolIcon sx={{ color: '#16a34a' }} />
                                            B. Academic Branches & Student Breakdown
                                        </Typography>
                                        <Chip
                                            label={`${deptDetail?.totalBranches ?? 0} Branches / Programs`}
                                            size="small"
                                            sx={{ bgcolor: '#f0fdf4', color: '#16a34a', fontWeight: 700, border: '1px solid #bbf7d0' }}
                                        />
                                    </Box>
                                    <Chip
                                        label={`Total Students: ${deptDetail?.totalStudents ?? 0}`}
                                        size="medium"
                                        sx={{ bgcolor: '#0d1b4c', color: '#ffffff', fontWeight: 700 }}
                                    />
                                </Box>

                                <Paper sx={{ borderRadius: 3, overflow: 'hidden', border: '1px solid #e2e8f0', boxShadow: 'none' }}>
                                    <TableContainer>
                                        <Table size="medium">
                                            <TableHead sx={{ bgcolor: '#f8fafc' }}>
                                                <TableRow>
                                                    <TableCell sx={{ fontWeight: '700', color: '#334155' }}>Program / Branch Name</TableCell>
                                                    <TableCell sx={{ fontWeight: '700', color: '#334155' }}>Level</TableCell>
                                                    <TableCell sx={{ fontWeight: '700', color: '#334155' }}>Program Code</TableCell>
                                                    <TableCell align="center" sx={{ fontWeight: '700', color: '#334155' }}>Intake Capacity</TableCell>
                                                    <TableCell align="right" sx={{ fontWeight: '700', color: '#334155' }}>Enrolled Students</TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {deptDetail?.branches && deptDetail.branches.length > 0 ? (
                                                    deptDetail.branches.map((branch: any) => (
                                                        <TableRow key={branch.id || branch.name} hover>
                                                            <TableCell sx={{ fontWeight: 600, color: '#0d1b4c' }}>
                                                                {branch.name}
                                                            </TableCell>
                                                            <TableCell>
                                                                <Chip
                                                                    label={branch.level || 'UG'}
                                                                    size="small"
                                                                    sx={{
                                                                        fontWeight: 700,
                                                                        fontSize: '0.72rem',
                                                                        bgcolor: branch.level === 'PhD' ? '#f3e8ff' : (branch.level === 'PG' ? '#e0f2fe' : '#dcfce7'),
                                                                        color: branch.level === 'PhD' ? '#7e22ce' : (branch.level === 'PG' ? '#0369a1' : '#15803d')
                                                                    }}
                                                                />
                                                            </TableCell>
                                                            <TableCell sx={{ color: '#64748b', fontFamily: 'monospace' }}>
                                                                {branch.code || '-'}
                                                            </TableCell>
                                                            <TableCell align="center" sx={{ color: '#475569' }}>
                                                                {branch.intakeCapacity || '-'}
                                                            </TableCell>
                                                            <TableCell align="right">
                                                                <Chip
                                                                    label={`${branch.studentCount} Students`}
                                                                    size="small"
                                                                    sx={{
                                                                        bgcolor: branch.studentCount > 0 ? '#eff6ff' : '#f1f5f9',
                                                                        color: branch.studentCount > 0 ? '#1d4ed8' : '#94a3b8',
                                                                        fontWeight: 700
                                                                    }}
                                                                />
                                                            </TableCell>
                                                        </TableRow>
                                                    ))
                                                ) : (
                                                    <TableRow>
                                                        <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                                                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                                                No academic branches configured for this department yet.
                                                            </Typography>
                                                            <Button
                                                                size="small"
                                                                variant="outlined"
                                                                onClick={() => navigate('/admin/programs')}
                                                                sx={{ textTransform: 'none' }}
                                                            >
                                                                Configure Department Sub-Branches &rarr;
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                </Paper>
                            </Box>

                            {/* SECTION C: Infrastructure & Academic Support */}
                            <Box sx={{ mb: 4 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                        <Typography variant="h6" fontWeight="800" sx={{ color: '#0d1b4c', display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <ScienceIcon sx={{ color: '#7c3aed' }} />
                                            C. Infrastructure & Academic Support
                                        </Typography>
                                        <Chip
                                            label={`${deptDetail?.totalLabs ?? 0} Laboratories`}
                                            size="small"
                                            sx={{ bgcolor: '#f5f3ff', color: '#7c3aed', fontWeight: 700, border: '1px solid #ddd6fe' }}
                                        />
                                    </Box>
                                </Box>

                                {deptDetail?.labs && deptDetail.labs.length > 0 ? (
                                    <Grid container spacing={2}>
                                        {deptDetail.labs.map((lab: any) => (
                                            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={lab.id}>
                                                <Card sx={{
                                                    p: 2,
                                                    borderRadius: 2.5,
                                                    border: '1px solid #e2e8f0',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                    bgcolor: '#ffffff'
                                                }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                        <Avatar sx={{ bgcolor: '#f5f3ff', color: '#7c3aed', width: 36, height: 36 }}>
                                                            <ScienceIcon fontSize="small" />
                                                        </Avatar>
                                                        <Box>
                                                            <Typography variant="body2" fontWeight="700" color="#0d1b4c">
                                                                {lab.name}
                                                            </Typography>
                                                            <Typography variant="caption" color="text.secondary">
                                                                {lab.equipmentCount || 0} Registered Equipment
                                                            </Typography>
                                                        </Box>
                                                    </Box>
                                                    {lab.link && (
                                                        <Button
                                                            size="small"
                                                            href={lab.link}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            sx={{ minWidth: 32, textTransform: 'none', fontSize: '0.75rem' }}
                                                        >
                                                            Lab Page
                                                        </Button>
                                                    )}
                                                </Card>
                                            </Grid>
                                        ))}
                                    </Grid>
                                ) : (
                                    <Paper sx={{ p: 3, textAlign: 'center', borderRadius: 2.5, bgcolor: '#f8fafc', border: '1px dashed #cbd5e1' }}>
                                        <Typography variant="body2" color="text.secondary">
                                            No laboratory or research facility profiles registered for this department.
                                        </Typography>
                                    </Paper>
                                )}
                            </Box>
                        </Box>
                    )}
                </>
            ) : error ? (
                <Box sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <Alert
                        severity="error"
                        sx={{ width: '100%', maxWidth: 600, mb: 2 }}
                        action={
                            <Button color="inherit" size="small" onClick={() => fetchStats(selectedDept)}>
                                Retry
                            </Button>
                        }
                    >
                        {error}
                    </Alert>
                </Box>
            ) : (
                <Typography>No Data Available</Typography>
            )}
        </Box>
    );
};

export default SuperAdminDashboard;
