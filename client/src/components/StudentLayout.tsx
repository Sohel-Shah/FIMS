// client/src/components/StudentLayout.tsx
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
  School as SchoolIcon,
  MenuBook as MenuBookIcon,
  FactCheck as FactCheckIcon,
  EmojiEvents as EmojiEventsIcon,
  RateReview as RateReviewIcon,
  ConfirmationNumber as ConfirmationNumberIcon,
  Grading as GradingIcon,
  Payments as PaymentsIcon,
  LocalLibrary as LocalLibraryIcon,
  EmojiObjects as EmojiObjectsIcon,
  ReportProblem as ReportProblemIcon,
  Logout as LogoutIcon
} from '@mui/icons-material';
import { logout } from '../store/authSlice';
import type { RootState } from '../store/store';

const DRAWER_WIDTH = 240;

const StudentLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/student');
  };

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const menuSections = [
    {
      section: 'Overview',
      items: [
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/student/dashboard' },
      ]
    },
    {
      section: 'Academics',
      items: [
        { text: 'My CGPA', icon: <SchoolIcon />, path: '/student/cgpa' },
        { text: 'My Courses', icon: <MenuBookIcon />, path: '/student/courses' },
        { text: 'My Attendance', icon: <FactCheckIcon />, path: '/student/attendance' },
        { text: 'Course Feedback', icon: <RateReviewIcon />, path: '/student/feedback' },
      ]
    },
    {
      section: 'Records',
      items: [
        { text: 'Hall Ticket', icon: <ConfirmationNumberIcon />, path: '/student/hall-ticket' },
        { text: 'Revaluation', icon: <GradingIcon />, path: '/student/revaluation' },
        { text: 'My Fees', icon: <PaymentsIcon />, path: '/student/fees' },
      ]
    },
    {
      section: 'Campus Life',
      items: [
        { text: 'My Library', icon: <LocalLibraryIcon />, path: '/student/my-library' },
      ]
    },
    {
      section: 'Research',
      items: [
        { text: 'My Innovations', icon: <EmojiObjectsIcon />, path: '/student/my-innovations' },
      ]
    },
    {
      section: 'Activities',
      items: [
        { text: 'Extracurricular', icon: <EmojiEventsIcon />, path: '/student/extracurricular' },
      ]
    },
    {
      section: 'Support',
      items: [
        { text: 'Grievances', icon: <ReportProblemIcon />, path: '/student/grievances' },
      ]
    },
  ];

  const drawerContent = (
    <div>
      <Toolbar sx={{ backgroundColor: 'secondary.main', color: 'white' }}>
        <Typography variant="h6" noWrap component="div" fontWeight="bold">
          SIMS Portal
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
                  backgroundColor: 'secondary.main',
                  color: 'secondary.contrastText',
                  '& .MuiListItemIcon-root': { color: 'secondary.contrastText' },
                  '&:hover': {
                    backgroundColor: 'secondary.dark',
                    color: 'secondary.contrastText',
                    '& .MuiListItemIcon-root': { color: 'secondary.contrastText' },
                  },
                },
              }}
            >
              <ListItemIcon sx={{ color: location.pathname === item.path ? 'secondary.contrastText' : 'inherit' }}>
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

      <AppBar position="fixed" color="secondary" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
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
            SIMS — Student Portal
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography variant="body2" sx={{ mr: 2, display: { xs: 'none', sm: 'block' } }}>
              {user?.email}
            </Typography>
            <IconButton onClick={handleMenu} color="inherit">
              <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                {user?.email?.[0]?.toUpperCase()}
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
      <Box component="nav" sx={{ width: { sm: DRAWER_WIDTH }, flexShrink: { sm: 0 } }}>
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

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{ flexGrow: 1, p: 3, width: { sm: `calc(100% - ${DRAWER_WIDTH}px)` }, mt: 8 }}
      >
        <Outlet />
      </Box>
    </Box>
  );
};

export default StudentLayout;
