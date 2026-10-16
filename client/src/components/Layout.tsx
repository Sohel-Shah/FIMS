// src/components/Layout.tsx
// client/src/components/Layout.tsx
// FIMS shell - FACULTY only. Admin-exclusive nav (Hall Tickets, Faculty/
// Student Directory, Admissions, Seat Matrix, Fee Structure, Innovation
// Review, Accreditation, Admin Dashboard) lives in AdminLayout.tsx instead;
// Library Catalog/Issue Desk live in LibraryLayout.tsx.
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
  School as SchoolIcon, // Used for My Advisees
  Science as ScienceIcon, // Used for Department Laboratories
  AssignmentInd as AssignmentIndIcon, // Used for Portfolios & Roles
  MenuBook as MenuBookIcon, // Used for My Courses (CO-PO Attainment)
  AutoStories as AutoStoriesIcon, // Used for Curriculum Structure & Syllabus
  Groups as GroupsIcon, // Used for Stakeholder Surveys
  FactCheck as FactCheckIcon, // Used for Question Paper Approvals
  LocalLibrary as LocalLibraryIcon, // Used for My Library
  Assessment as AssessmentIcon, // Used for My Performance Appraisal (FPMS)
  Summarize as SummarizeIcon, // Used for Report Generation
  Grading as GradingIcon, // Used for FPMS Review
  Build as BuildIcon, // Used for Report Maintenance
  ReportProblem as ReportProblemIcon, // Used for Grievance Review
  Logout as LogoutIcon
} from '@mui/icons-material';
import { logout } from '../store/authSlice';
import type { RootState } from '../store/store';

const DRAWER_WIDTH = 240;

const Layout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  // FACULTY-only shell - every item here is visible to every user who
  // reaches it, since AdminLogin/Login already gate by role at sign-in.
  const menuSections: { section: string; items: { text: string; icon: React.ReactNode; path: string }[] }[] = [
    {
      section: 'Overview',
      items: [
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
        { text: 'My Profile', icon: <PersonIcon />, path: '/profile' },
        { text: 'Report Generation', icon: <SummarizeIcon />, path: '/reports' },
      ]
    },
    {
      section: 'Academics',
      items: [
        { text: 'My Advisees', icon: <SchoolIcon />, path: '/my-advisees' },
        { text: 'Department Laboratories', icon: <ScienceIcon />, path: '/laboratories' },
        { text: 'Portfolios & Roles', icon: <AssignmentIndIcon />, path: '/portfolios' },
        { text: 'Stakeholder Surveys', icon: <GroupsIcon />, path: '/stakeholder-surveys' },
        { text: 'Question Paper Approvals', icon: <FactCheckIcon />, path: '/question-paper-approvals' },
      ]
    },
    {
      section: 'Curriculum Design',
      items: [
        { text: 'My Courses (CO-PO Attainment)', icon: <MenuBookIcon />, path: '/my-courses' },
        { text: 'Curriculum Structure & Syllabus', icon: <AutoStoriesIcon />, path: '/curriculum-design' },
      ]
    },
    {
      section: 'Performance Appraisal',
      items: [
        { text: 'My Performance Appraisal', icon: <AssessmentIcon />, path: '/fpms/my-appraisal' },
        { text: 'FPMS Review', icon: <GradingIcon />, path: '/fpms/review' },
      ]
    },
    {
      section: 'Campus Services',
      items: [
        { text: 'My Library', icon: <LocalLibraryIcon />, path: '/my-library' },
      ]
    },
    {
      section: 'Infrastructure',
      items: [
        { text: 'Report Maintenance', icon: <BuildIcon />, path: '/report-maintenance' },
      ]
    },
    {
      section: 'Support',
      items: [
        { text: 'Grievance Review', icon: <ReportProblemIcon />, path: '/grievances/review' },
      ]
    },
  ];

  const drawerContent = (
    <div>
      <Toolbar sx={{ backgroundColor: 'primary.main', color: 'white' }}>
        <Typography variant="h6" noWrap component="div" fontWeight="bold">
          FIMS Portal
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

      {/* Top Header */}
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
            Faculty Dashboard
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

      {/* Sidebar Navigation */}
      <Box
        component="nav"
        className="no-print"
        sx={{
          width: { sm: DRAWER_WIDTH },
          flexShrink: { sm: 0 },
          '@media print': { display: 'none !important' }
        }}
      >
        {/* Mobile Drawer */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ display: { xs: 'block', sm: 'none' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}
        >
          {drawerContent}
        </Drawer>

        {/* Desktop Drawer */}
        <Drawer
          variant="permanent"
          sx={{ display: { xs: 'none', sm: 'block' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}
          open
        >
          {drawerContent}
        </Drawer>
      </Box>

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: location.pathname.startsWith('/my-courses') ? 0 : 3,
          width: { sm: `calc(100% - ${DRAWER_WIDTH}px)` },
          mt: 8,
          minHeight: 'calc(100vh - 64px)',
          overflow: location.pathname.startsWith('/my-courses') ? 'hidden' : 'auto',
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
        {/* This is where the Page content (Dashboard, Profile) will appear */}
        <Outlet />
      </Box>
    </Box>
  );
};

export default Layout;
