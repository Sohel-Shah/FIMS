// client/src/pages/LandingPage.tsx
// Entry point for every portal. Visually inspired by coeptech.ac.in (deep
// navy header, serif display heading, white content sections, red/maroon
// accent) — reimplemented from scratch, no scraped assets/photography.
import { useNavigate } from 'react-router-dom';
import { Box, Container, Typography, Card, CardContent, Button, Grid, Stack } from '@mui/material';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import SchoolIcon from '@mui/icons-material/School';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import ApartmentIcon from '@mui/icons-material/Apartment';
import PublicIcon from '@mui/icons-material/Public';
import HotelIcon from '@mui/icons-material/Hotel';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

const NAVY = '#0d1b4c';
const NAVY_LIGHT = '#1a2f6e';
const MAROON = '#a91d3a';
const MAROON_LIGHT = '#8a1730';

const PORTALS = [
  {
    icon: AccountBalanceIcon,
    color: NAVY,
    hoverColor: NAVY_LIGHT,
    title: 'Faculty Portal',
    tag: 'FIMS',
    description: 'For faculty — courses, appraisals, advising, curriculum design, and more.',
    path: '/login',
    cta: 'Enter FIMS',
  },
  {
    icon: SchoolIcon,
    color: MAROON,
    hoverColor: MAROON_LIGHT,
    title: 'Student Portal',
    tag: 'SIMS',
    description: 'For students — academics, CGPA, attendance, fees, library, and course feedback.',
    path: '/student',
    cta: 'Enter SIMS',
  },
  {
    icon: AdminPanelSettingsIcon,
    color: NAVY,
    hoverColor: NAVY_LIGHT,
    title: 'Admin Portal',
    tag: 'Admin',
    description: 'For institute administrators — admissions, fees, directories, and governance.',
    path: '/admin',
    cta: 'Enter Admin',
  },
  {
    icon: LibraryBooksIcon,
    color: MAROON,
    hoverColor: MAROON_LIGHT,
    title: 'Library Portal',
    tag: 'Library',
    description: 'For library staff — catalog management and the issue/return desk.',
    path: '/library',
    cta: 'Enter Library',
  },
  {
    icon: ApartmentIcon,
    color: NAVY,
    hoverColor: NAVY_LIGHT,
    title: 'Infrastructure Portal',
    tag: 'Infrastructure',
    description: 'For estate staff — asset & lab equipment inventory, maintenance requests.',
    path: '/infra',
    cta: 'Enter Infrastructure',
  },
  {
    icon: HotelIcon,
    color: NAVY,
    hoverColor: NAVY_LIGHT,
    title: 'Hostel System',
    tag: 'Hostel',
    description: 'Hostel admission rounds, merit lists, quota-based seat matrix & room allotments.',
    path: '/hostel/login',
    cta: 'Enter Hostel',
  },
  {
    icon: PublicIcon,
    color: MAROON,
    hoverColor: MAROON_LIGHT,
    title: 'Institute Overview',
    tag: 'Institute',
    description: "Open to everyone — students, faculty, and staff — a summary of the institute's departments.",
    path: '/institute',
    cta: 'View Institute',
  },
];

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: '#f4f5f9' }}>
      {/* Header */}
      <Box sx={{ bgcolor: NAVY, color: 'white', py: 2 }}>
        <Container maxWidth="lg">
          <Stack direction="row" alignItems="center" spacing={2}>
            <Box
              sx={{
                width: 48, height: 48, borderRadius: '50%', bgcolor: 'white',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}
            >
              <AccountBalanceIcon sx={{ color: NAVY }} />
            </Box>
            <Box>
              <Typography variant="h6" fontWeight="bold" lineHeight={1.2}>
                COEP Technological University
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.75 }}>
                Faculty &amp; Institute Management System
              </Typography>
            </Box>
          </Stack>
        </Container>
      </Box>

      {/* Hero */}
      <Box
        sx={{
          background: `linear-gradient(135deg, ${NAVY} 0%, ${NAVY_LIGHT} 100%)`,
          color: 'white',
          py: { xs: 6, md: 10 },
          textAlign: 'center',
        }}
      >
        <Container maxWidth="md">
          <Typography variant="overline" sx={{ letterSpacing: 3, opacity: 0.8 }}>
            Welcome to
          </Typography>
          <Typography
            variant="h3"
            fontWeight="bold"
            sx={{ fontFamily: 'Georgia, "Times New Roman", serif', mb: 2, fontSize: { xs: '2rem', md: '2.75rem' } }}
          >
            Faculty &amp; Institute Management System
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.85, maxWidth: 560, mx: 'auto' }}>
            One platform for the institute's operations — choose your portal below to continue.
          </Typography>
        </Container>
      </Box>

      {/* Portal cards */}
      <Container maxWidth="lg" sx={{ flexGrow: 1, mt: { xs: -5, md: -7 }, mb: 6, position: 'relative' }}>
        <Grid container spacing={3}>
          {PORTALS.map((portal) => {
            const Icon = portal.icon;
            return (
              <Grid key={portal.path} size={{ xs: 12, sm: 6, md: 4 }}>
                <Card elevation={6} sx={{ height: '100%', borderRadius: 2, display: 'flex', flexDirection: 'column' }}>
                  <CardContent sx={{ p: 4, display: 'flex', flexDirection: 'column', flexGrow: 1, '&:last-child': { pb: 4 } }}>
                    <Box
                      sx={{
                        width: 56, height: 56, borderRadius: 2, bgcolor: `${portal.color}14`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2,
                      }}
                    >
                      <Icon sx={{ color: portal.color, fontSize: 30 }} />
                    </Box>
                    <Typography variant="h6" fontWeight="bold" color={NAVY}>
                      {portal.title}
                    </Typography>
                    <Typography variant="caption" sx={{ color: MAROON, fontWeight: 700, letterSpacing: 1 }}>
                      {portal.tag}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5, mb: 3, flexGrow: 1 }}>
                      {portal.description}
                    </Typography>
                    <Button
                      variant="contained"
                      size="large"
                      endIcon={<ArrowForwardIcon />}
                      onClick={() => navigate(portal.path)}
                      sx={{ bgcolor: portal.color, '&:hover': { bgcolor: portal.hoverColor }, alignSelf: 'flex-start' }}
                    >
                      {portal.cta}
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      </Container>

      {/* Footer */}
      <Box sx={{ bgcolor: NAVY, color: 'white', py: 2.5, textAlign: 'center' }}>
        <Typography variant="caption" sx={{ opacity: 0.75 }}>
          &copy; {new Date().getFullYear()} COEP Technological University &middot; Faculty &amp; Institute Management System
        </Typography>
      </Box>
    </Box>
  );
};

export default LandingPage;
