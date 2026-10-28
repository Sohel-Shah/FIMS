// client/src/components/AdminLayout.tsx
import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, AppBar, Toolbar, Typography, IconButton, Drawer,
  List, ListItemButton, ListItemIcon, ListItemText, ListSubheader,
  Avatar, Menu, MenuItem, Divider, CssBaseline
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  Person as PersonIcon,
  People as PeopleIcon,
  School as SchoolIcon,
  MenuBook as MenuBookIcon,
  FactCheck as FactCheckIcon,
  ConfirmationNumber as ConfirmationNumberIcon,
  AutoStories as AutoStoriesIcon,
  Grading as GradingIcon,
  HowToReg as HowToRegIcon,
  EventSeat as EventSeatIcon,
  RequestQuote as RequestQuoteIcon,
  Lightbulb as LightbulbIcon,
  Verified as VerifiedIcon,
  Build as BuildIcon,
  ReportProblem as ReportProblemIcon,
  Hotel as HotelIcon,
  Assessment as AssessmentIcon,
  Logout as LogoutIcon,
  Security as SecurityIcon,
  AccountTree as AccountTreeIcon,
  Science as ScienceIcon,
  Badge as BadgeIcon
} from '@mui/icons-material';
import { logout } from '../store/authSlice';
import type { RootState } from '../store/store';

const DRAWER_WIDTH = 240;

const AdminLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/admin');
  };

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const isSuperAdmin = user?.role === 'SUPERADMIN';

  // Superadmin-specific section order:
  // Overview -> People -> Performance Appraisal -> Academics Oversight -> Finance -> Research -> Infrastructure -> Governance -> Support
  const superadminMenuSections: { section: string; items: { text: string; icon: React.ReactNode; path: string }[] }[] = [
    {
      section: 'Overview',
      items: [
        { text: 'Admin Dashboard', icon: <DashboardIcon />, path: '/admin/dashboard' },
        { text: 'My Profile', icon: <PersonIcon />, path: '/admin/profile' },
      ]
    },
    {
      section: 'People',
      items: [
        { text: 'Faculty Directory', icon: <PeopleIcon />, path: '/admin/faculty-directory' },
        { text: 'Student Directory', icon: <SchoolIcon />, path: '/admin/students' },
        { text: 'Admissions', icon: <HowToRegIcon />, path: '/admin/admissions' },
        { text: 'Seat Matrix', icon: <EventSeatIcon />, path: '/admin/seat-matrix' },
        { text: 'Hostel Management', icon: <HotelIcon />, path: '/admin/hostel' },
      ]
    },
    {
      section: 'Performance Appraisal',
      items: [
        { text: 'FPMS Review', icon: <GradingIcon />, path: '/admin/fpms/review' },
      ]
    },
    {
      section: 'Academics Oversight',
      items: [
        { text: 'Department Sub-Branches', icon: <AccountTreeIcon />, path: '/admin/programs' },
        { text: 'Laboratories', icon: <ScienceIcon />, path: '/admin/laboratories' },
        { text: 'CO-PO Attainment', icon: <MenuBookIcon />, path: '/admin/copo-studio' },
        { text: 'Question Paper Approvals', icon: <FactCheckIcon />, path: '/admin/question-paper-approvals' },
        { text: 'Hall Tickets', icon: <ConfirmationNumberIcon />, path: '/admin/hall-tickets' },
        { text: 'ID Cards', icon: <BadgeIcon />, path: '/admin/id-cards' },
        { text: 'Curriculum Oversight', icon: <AutoStoriesIcon />, path: '/admin/curriculum-oversight' },
      ]
    },
    {
      section: 'Finance',
      items: [
        { text: 'Fee Structure', icon: <RequestQuoteIcon />, path: '/admin/fee-structure' },
      ]
    },
    {
      section: 'Research',
      items: [
        { text: 'Innovation Review', icon: <LightbulbIcon />, path: '/admin/innovation-review' },
      ]
    },
    {
      section: 'Infrastructure',
      items: [
        { text: 'Report Maintenance', icon: <BuildIcon />, path: '/admin/report-maintenance' },
      ]
    },
    {
      section: 'Governance',
      items: [
        { text: 'Roles & Authorities', icon: <SecurityIcon />, path: '/admin/authorities' },
        { text: 'Accreditation', icon: <VerifiedIcon />, path: '/admin/accreditation' },
        { text: 'Report Generation', icon: <AssessmentIcon />, path: '/admin/reports' },
        { text: 'Faculty Reports', icon: <PeopleIcon />, path: '/admin/reports/faculty' },
        { text: 'Student Reports', icon: <SchoolIcon />, path: '/admin/reports/student' },
      ]
    },
    {
      section: 'Support',
      items: [
        { text: 'Grievance Review', icon: <ReportProblemIcon />, path: '/admin/grievances' },
      ]
    },
  ];

  // Default section order for regular Admin
  const regularAdminMenuSections: { section: string; items: { text: string; icon: React.ReactNode; path: string }[] }[] = [
    {
      section: 'Overview',
      items: [
        { text: 'Admin Dashboard', icon: <DashboardIcon />, path: '/admin/dashboard' },
        { text: 'My Profile', icon: <PersonIcon />, path: '/admin/profile' },
      ]
    },
    {
      section: 'Academics Oversight',
      items: [
        { text: 'Department Sub-Branches', icon: <AccountTreeIcon />, path: '/admin/programs' },
        { text: 'Laboratories', icon: <ScienceIcon />, path: '/admin/laboratories' },
        { text: 'CO-PO Attainment', icon: <MenuBookIcon />, path: '/admin/copo-studio' },
        { text: 'Question Paper Approvals', icon: <FactCheckIcon />, path: '/admin/question-paper-approvals' },
        { text: 'Hall Tickets', icon: <ConfirmationNumberIcon />, path: '/admin/hall-tickets' },
        { text: 'ID Cards', icon: <BadgeIcon />, path: '/admin/id-cards' },
        { text: 'Curriculum Oversight', icon: <AutoStoriesIcon />, path: '/admin/curriculum-oversight' },
      ]
    },
    {
      section: 'Performance Appraisal',
      items: [
        { text: 'FPMS Review', icon: <GradingIcon />, path: '/admin/fpms/review' },
      ]
    },
    {
      section: 'People',
      items: [
        { text: 'Faculty Directory', icon: <PeopleIcon />, path: '/admin/faculty-directory' },
        { text: 'Student Directory', icon: <SchoolIcon />, path: '/admin/students' },
        { text: 'Admissions', icon: <HowToRegIcon />, path: '/admin/admissions' },
        { text: 'Seat Matrix', icon: <EventSeatIcon />, path: '/admin/seat-matrix' },
        { text: 'Hostel Management', icon: <HotelIcon />, path: '/admin/hostel' },
      ]
    },
    {
      section: 'Finance',
      items: [
        { text: 'Fee Structure', icon: <RequestQuoteIcon />, path: '/admin/fee-structure' },
      ]
    },
    {
      section: 'Research',
      items: [
        { text: 'Innovation Review', icon: <LightbulbIcon />, path: '/admin/innovation-review' },
      ]
    },
    {
      section: 'Governance',
      items: [
        { text: 'Roles & Authorities', icon: <SecurityIcon />, path: '/admin/authorities' },
        { text: 'Accreditation', icon: <VerifiedIcon />, path: '/admin/accreditation' },
        { text: 'Report Generation', icon: <AssessmentIcon />, path: '/admin/reports' },
        { text: 'Faculty Reports', icon: <PeopleIcon />, path: '/admin/reports/faculty' },
        { text: 'Student Reports', icon: <SchoolIcon />, path: '/admin/reports/student' },
      ]
    },
    {
      section: 'Infrastructure',
      items: [
        { text: 'Report Maintenance', icon: <BuildIcon />, path: '/admin/report-maintenance' },
      ]
    },
    {
      section: 'Support',
      items: [
        { text: 'Grievance Review', icon: <ReportProblemIcon />, path: '/admin/grievances' },
      ]
    },
  ];

  const menuSections = isSuperAdmin ? superadminMenuSections : regularAdminMenuSections;

  const drawerContent = (
    <div>
      <Toolbar sx={{ backgroundColor: 'primary.main', color: 'white' }}>
        <Typography variant="h6" noWrap component="div" fontWeight="bold">
          Admin Portal
        </Typography>
      </Toolbar>
      <Divider />
      {menuSections.map((section) => (
        <List
          key={section.section}
          subheader={
            <ListSubheader component="div" sx={{ lineHeight: '32px', fontWeight: 'bold' }}>
              {section.section}
            </ListSubheader>
          }
        >
          {section.items.map((item) => (
            <ListItemButton
              key={item.text}
              onClick={() => navigate(item.path)}
              selected={location.pathname === item.path}
              sx={{
                mx: 1,
                borderRadius: 1.5,
                mb: 0.5,
                '&:hover': {
                  backgroundColor: 'action.hover',
                },
                '&.Mui-selected': {
                  backgroundColor: 'primary.main',
                  color: 'primary.contrastText',
                  '& .MuiListItemIcon-root': { color: 'primary.contrastText' },
                  '&:hover': {
                    backgroundColor: 'primary.dark',
                    color: 'primary.contrastText',
                    '& .MuiListItemIcon-root': { color: 'primary.contrastText' },
                  },
                },
              }}
            >
              <ListItemIcon sx={{ color: location.pathname === item.path ? 'primary.contrastText' : 'inherit' }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          ))}
        </List>
      ))}
    </div>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />

      <AppBar
        position="fixed"
        className="no-print"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          '@media print': { display: 'none !important' }
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={() => setMobileOpen(!mobileOpen)}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>

          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Admin Console
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography variant="body2" sx={{ mr: 2, display: { xs: 'none', sm: 'block' } }}>
              {user?.email}
            </Typography>
            <IconButton onClick={handleMenu} color="inherit">
              <Avatar sx={{ width: 32, height: 32, bgcolor: 'secondary.main' }}>
                {user?.email[0].toUpperCase()}
              </Avatar>
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={() => setAnchorEl(null)}
            >
              <MenuItem onClick={handleLogout}>
                <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>
                Logout
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        className="no-print"
        sx={{
          width: { sm: DRAWER_WIDTH },
          flexShrink: { sm: 0 },
          '@media print': { display: 'none !important' }
        }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ display: { xs: 'block', sm: 'none' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}
        >
          {drawerContent}
        </Drawer>

        <Drawer
          variant="permanent"
          sx={{ display: { xs: 'none', sm: 'block' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}
          open
        >
          {drawerContent}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: location.pathname.startsWith('/admin/copo-studio') ? 0 : 3,
          width: { sm: `calc(100% - ${DRAWER_WIDTH}px)` },
          mt: 8,
          minHeight: 'calc(100vh - 64px)',
          overflow: location.pathname.startsWith('/admin/copo-studio') ? 'hidden' : 'auto',
          '@media print': {
            width: '100% !important',
            maxWidth: '100% !important',
            mt: '0 !important',
            ml: '0 !important',
            p: '0 !important',
            minHeight: 'auto !important'
          }
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
};

export default AdminLayout;
