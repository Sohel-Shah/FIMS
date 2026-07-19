// client/src/pages/profile/ProfilePage.tsx
import { useState } from 'react';
import { Box, Tabs, Tab, Typography, Paper, Button } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

// Section Imports
import PersonalInfoForm from './sections/PersonalInfoForm';
import Qualifications from './sections/Qualifications';
import Publications from './sections/Publications';
import Patents from './sections/Patents';
import Projects from './sections/Projects';
import Training from './sections/Training';
import Thesis from './sections/Thesis';
import Experience from './sections/Experience';
import Memberships from './sections/Memberships';
import Awards from './sections/Awards';
interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div hidden={value !== index} {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const ProfilePage = () => {
  const [value, setValue] = useState(0);
  
  // Get Token from Redux for secure API call
  const token = useSelector((state: RootState) => state.auth.token);

  const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  // Logic to download the PDF
  const handleDownload = async () => {
    try {
      const response = await axios.get('/api/profile/report/pdf', {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob', // IMPORTANT: Tells axios to handle binary data (PDF)
      });
      
      // Create a temporary link to trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'Faculty_Profile.pdf'); // The filename
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed", error);
      alert("Failed to download report. Please try again.");
    }
  };

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header with Download Button */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>
          My Faculty Profile
        </Typography>
        <Button 
          variant="contained" 
          color="success" 
          startIcon={<DownloadIcon />}
          onClick={handleDownload}
        >
          Download PDF Report
        </Button>
      </Box>
      
      <Paper square elevation={2}>
        <Tabs value={value} onChange={handleChange} variant="scrollable" scrollButtons="auto">
          <Tab label="1. Personal Info" />
          <Tab label="2. Qualifications" />
          <Tab label="3. Publications" />
          <Tab label="4.Patents & IPR" />
          <Tab label="5. Projects" />
          <Tab label="6. Training" />
          <Tab label="7. Student Guidance" />
          <Tab label="8. Experience" />
          <Tab label="9. Memberships" />
          <Tab label="10. Awards" />
        </Tabs>
      </Paper>

      <TabPanel value={value} index={0}>
        <PersonalInfoForm /> 
      </TabPanel>

      <TabPanel value={value} index={1}>
        <Qualifications />
      </TabPanel>

      <TabPanel value={value} index={2}>
        <Publications />
      </TabPanel>

      <TabPanel value={value} index={3}>
        <Patents />
      </TabPanel>

      <TabPanel value={value} index={4}>
        <Projects />
      </TabPanel>

      <TabPanel value={value} index={5}>
        <Training />
      </TabPanel>

      <TabPanel value={value} index={6}>
        <Thesis />
      </TabPanel>

      <TabPanel value={value} index={7}>
        <Experience />
      </TabPanel>

      <TabPanel value={value} index={8}> 
        <Memberships /> 
      </TabPanel>

      <TabPanel value={value} index={9}> 
        <Awards /> 
      </TabPanel>
    </Box>
  );
};

export default ProfilePage;