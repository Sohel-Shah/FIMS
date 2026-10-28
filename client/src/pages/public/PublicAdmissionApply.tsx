// client/src/pages/public/PublicAdmissionApply.tsx
import React, { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Paper, Stepper, Step, StepLabel,
  TextField, MenuItem, Button, Grid, Chip, Alert, CircularProgress,
  Checkbox, FormControlLabel,
  Divider, Card, CardContent, IconButton, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Stack, Tooltip
} from '@mui/material';
import {
  School as SchoolIcon,
  Person as PersonIcon,
  Home as HomeIcon,
  Assignment as AssignmentIcon,
  CloudUpload as UploadIcon,
  CheckCircle as CheckCircleIcon,
  Print as PrintIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  ArrowBack as ArrowBackIcon,
  ArrowForward as ArrowForwardIcon,
  Send as SendIcon,
  Article as ArticleIcon
} from '@mui/icons-material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const STEPS = [
  'Personal & Identification',
  'Parent & Correspondence',
  'Category & Reservation',
  'Academics, Entrance & Documents',
  'Review & Submission'
];

const REQUIRED_DOC_TYPES = [
  '10th (SSC) Marksheet',
  '12th (HSC) / Diploma Marksheet',
  'Domicile / Birth Certificate',
  'Caste Certificate',
  'Caste Validity Certificate',
  'Non-Creamy Layer Certificate',
  'College Leaving / Transfer Certificate (LC/TC)',
  'Migration Certificate',
  'Entrance Scorecard (CET/JEE/GATE)',
  'Photo ID (Aadhar Card)'
];

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const GENDERS = ['Male', 'Female', 'Other'];
const MARITAL_STATUSES = ['Unmarried', 'Married'];
const REGIONS = ['Urban', 'Rural'];

export const PublicAdmissionApply: React.FC = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState<string | null>(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [submittedData, setSubmittedData] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Config options loaded from backend
  const [config, setConfig] = useState<{
    academicYear: string;
    departments: string[];
    programs: { name: string; department: string; level: string }[];
    quotas: string[];
    seatTypes: string[];
    categories: string[];
  }>({
    academicYear: '2026-2027',
    departments: [],
    programs: [],
    quotas: [],
    seatTypes: [],
    categories: []
  });

  // Form State
  const [formData, setFormData] = useState<any>({
    // Step 1: Personal & Identification
    candidateAppId: '',
    firstName: '',
    middleName: '',
    lastName: '',
    nameDevnagari: '',
    motherName: '',
    gender: 'Male',
    dob: '',
    birthPlaceCity: '',
    birthPlaceState: 'Maharashtra',
    birthPlaceCountry: 'India',
    bloodGroup: 'B+',
    photoUrl: '',
    contactNo: '',
    personalEmail: '',
    department: '',
    program: '',
    admissionLevel: 'UG',
    admissionYear: '2026-2027',
    admissionType: 'Regular',

    // Step 2: Parent & Correspondence
    parentName: '',
    parentMobile: '',
    parentAltMobile: '',
    parentEmail: '',
    address: '',
    addressTaluka: '',
    addressDistrict: '',
    addressState: 'Maharashtra',
    addressPin: '',
    hasLocalGuardian: false,
    localGuardianName: '',
    localGuardianAddress: '',
    localGuardianContact: '',
    annualIncome: '',
    nationality: 'Indian',
    region: 'Urban',
    maritalStatus: 'Unmarried',

    // Step 3: Reservation, Category & Minority Details
    isBackwardClass: false,
    category: 'Open',
    religion: 'Hindu',
    caste: '',
    quota: 'CAP',
    seatType: 'GOPEN',
    isLinguisticMinority: false,
    motherTongue: 'Marathi',
    isReligiousMinority: false,
    religiousMinorityType: '',
    isDisability: false,
    disabilityDetails: '',

    // Step 4: Academic, Entrance & Documents
    abcId: '',
    antiRaggingRefNo: '',
    entranceExamType: 'MHT-CET',
    entranceRollNo: '',
    entranceScore: '',
    entrancePercentile: '',
    entranceRank: '',
    sscBoard: '',
    sscYear: '',
    sscInstitute: '',
    sscMarks: '',
    sscMaxMarks: '',
    sscPercentage: '',
    hscBoard: '',
    hscYear: '',
    hscInstitute: '',
    hscMarks: '',
    hscMaxMarks: '',
    hscPercentage: '',
    gradDegree: '',
    gradUniversity: '',
    gradYear: '',
    gradInstitute: '',
    gradPercentage: '',

    // Uploaded Documents
    documents: [] as { docType: string; url: string; filename?: string }[],
    // Undertaking
    pendingDocuments: '',
    undertakingDate: new Date().toISOString().split('T')[0],
    undertakingAgreed: false
  });

  // Fetch admission configuration
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await axios.get('/api/admissions/public/config');
        setConfig(res.data);
        setFormData((prev: any) => ({
          ...prev,
          admissionYear: res.data.academicYear || '2026-2027',
          department: res.data.departments[0] || 'Mechanical Engineering',
          program: res.data.programs[0]?.name || 'B.Tech Mechanical Engineering',
          quota: res.data.quotas[0] || 'CAP',
          seatType: res.data.seatTypes[0] || 'GOPEN',
          category: res.data.categories[0] || 'Open'
        }));
      } catch (err) {
        console.error('Error fetching config:', err);
      } finally {
        setLoadingConfig(false);
      }
    };
    fetchConfig();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev: any) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev: any) => ({ ...prev, [name]: value }));
    }
  };

  // Upload passport photo
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoUploading(true);
    const data = new FormData();
    data.append('file', file);
    try {
      const res = await axios.post('/api/admissions/public/upload', data);
      setFormData((prev: any) => ({ ...prev, photoUrl: res.data.fileUrl }));
    } catch (err) {
      alert('Failed to upload photo. Please ensure file is valid JPG/PNG.');
    } finally {
      setPhotoUploading(false);
    }
  };

  // Upload certificate documents
  const handleDocumentUpload = async (e: React.ChangeEvent<HTMLInputElement>, docType: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingDoc(docType);
    const data = new FormData();
    data.append('file', file);
    try {
      const res = await axios.post('/api/admissions/public/upload', data);
      const newDoc = { docType, url: res.data.fileUrl, filename: file.name };
      setFormData((prev: any) => {
        const filtered = prev.documents.filter((d: any) => d.docType !== docType);
        return { ...prev, documents: [...filtered, newDoc] };
      });
    } catch (err) {
      alert(`Failed to upload ${docType}.`);
    } finally {
      setUploadingDoc(null);
    }
  };

  const handleRemoveDocument = (docType: string) => {
    setFormData((prev: any) => ({
      ...prev,
      documents: prev.documents.filter((d: any) => d.docType !== docType)
    }));
  };

  // Validate current step before proceeding
  const handleNext = () => {
    setErrorMsg(null);
    if (activeStep === 0) {
      if (!formData.firstName.trim() || !formData.lastName.trim()) {
        setErrorMsg('Please enter Candidate First Name and Last Name.');
        return;
      }
      if (!formData.contactNo.trim() || !formData.personalEmail.trim()) {
        setErrorMsg('Candidate Mobile Number and Personal Email ID are required.');
        return;
      }
      if (!formData.dob) {
        setErrorMsg('Please specify Date of Birth.');
        return;
      }
      if (!formData.department) {
        setErrorMsg('Please select a Department.');
        return;
      }
    } else if (activeStep === 1) {
      if (!formData.parentName.trim() || !formData.parentMobile.trim()) {
        setErrorMsg('Parent / Guardian Name and Mobile Number are required.');
        return;
      }
      if (!formData.address.trim()) {
        setErrorMsg('Please provide Permanent Address.');
        return;
      }
    } else if (activeStep === 2) {
      if (!formData.seatType || !formData.category) {
        setErrorMsg('Please select Seat Type and Category.');
        return;
      }
    } else if (activeStep === 3) {
      if (!formData.undertakingAgreed && formData.documents.length < 2) {
        setErrorMsg('Please upload required academic certificates or check the Digital Undertaking agreement.');
        return;
      }
    }

    setActiveStep((prev) => prev + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setErrorMsg(null);
    setActiveStep((prev) => prev - 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Submit Final Application
  const handleSubmitApplication = async () => {
    setSubmitting(true);
    setErrorMsg(null);

    // Build structured academic records
    const academicRecords = [
      {
        exam: 'SSC (10th Std)',
        board: formData.sscBoard || 'MSBSHSE',
        year: formData.sscYear,
        institute: formData.sscInstitute,
        marks: formData.sscMarks,
        maxMarks: formData.sscMaxMarks,
        percentage: formData.sscPercentage
      },
      {
        exam: 'HSC (12th Std) / Diploma',
        board: formData.hscBoard || 'MSBSHSE / MSBTE',
        year: formData.hscYear,
        institute: formData.hscInstitute,
        marks: formData.hscMarks,
        maxMarks: formData.hscMaxMarks,
        percentage: formData.hscPercentage
      }
    ];

    if (formData.gradDegree) {
      academicRecords.push({
        exam: `Graduation (${formData.gradDegree})`,
        board: formData.gradUniversity,
        year: formData.gradYear,
        institute: formData.gradInstitute,
        marks: formData.gradPercentage,
        maxMarks: '100',
        percentage: formData.gradPercentage
      });
    }

    const payload = {
      ...formData,
      academicRecords
    };

    try {
      const res = await axios.post('/api/admissions/public/apply', payload);
      setSubmittedData(res.data);
      setActiveStep(STEPS.length); // move to success screen
    } catch (err: any) {
      console.error('Submission failed:', err);
      setErrorMsg(err.response?.data?.message || 'Error submitting application. Please verify all fields and retry.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingConfig) {
    return (
      <Box sx={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress size={50} sx={{ color: '#0a4d68' }} />
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: '#f1f5f9', minHeight: '100vh', py: 4, px: { xs: 1.5, sm: 3 } }}>
      <Container maxWidth="lg">
        {/* Header Branding */}
        <Paper
          elevation={2}
          sx={{
            p: 3,
            mb: 3,
            borderRadius: 3,
            background: 'linear-gradient(135deg, #0a4d68 0%, #088395 100%)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <SchoolIcon sx={{ fontSize: 50, color: '#fef08a' }} />
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: 0.5 }}>
                COEP TECHNOLOGICAL UNIVERSITY, PUNE
              </Typography>
              <Typography variant="subtitle2" sx={{ opacity: 0.9 }}>
                Student Online Admission & Intake Portal • Academic Cycle {config.academicYear}
              </Typography>
            </Box>
          </Box>
          <Chip
            label="Official Public Intake"
            sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white', fontWeight: 700 }}
          />
        </Paper>

        {/* Stepper Navigation */}
        {activeStep < STEPS.length && (
          <Paper elevation={1} sx={{ p: 2.5, mb: 3, borderRadius: 3 }}>
            <Stepper activeStep={activeStep} alternativeLabel>
              {STEPS.map((label) => (
                <Step key={label}>
                  <StepLabel
                    sx={{
                      '& .MuiStepLabel-label': { fontWeight: 600, fontSize: '0.85rem' },
                      '& .Mui-active': { color: '#088395 !important', fontWeight: 700 },
                      '& .Mui-completed': { color: '#059669 !important' }
                    }}
                  >
                    {label}
                  </StepLabel>
                </Step>
              ))}
            </Stepper>
          </Paper>
        )}

        {errorMsg && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setErrorMsg(null)}>
            {errorMsg}
          </Alert>
        )}

        {/* ========================================================= */}
        {/* STEP 1: PERSONAL & IDENTIFICATION DETAILS                */}
        {/* ========================================================= */}
        {activeStep === 0 && (
          <Paper elevation={2} sx={{ p: 4, borderRadius: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <PersonIcon sx={{ color: '#088395', fontSize: 28 }} />
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#0a4d68' }}>
                Step 1: Personal & Identification Details
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Enter candidate details strictly as per SSC / Entrance Examination score cards. Full name must be in BLOCK letters.
            </Typography>

            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  fullWidth
                  required
                  label="Candidate Application ID"
                  name="candidateAppId"
                  placeholder="e.g. EN26104821 / JEE Roll No."
                  value={formData.candidateAppId}
                  onChange={handleInputChange}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  select
                  fullWidth
                  required
                  label="Department"
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                >
                  {config.departments.map((d) => (
                    <MenuItem key={d} value={d}>{d}</MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  select
                  fullWidth
                  required
                  label="Program / Degree"
                  name="program"
                  value={formData.program}
                  onChange={handleInputChange}
                >
                  {config.programs
                    .filter((p) => !formData.department || p.department === formData.department)
                    .map((p) => (
                      <MenuItem key={p.name} value={p.name}>
                        {p.name} ({p.level})
                      </MenuItem>
                    ))}
                  <MenuItem value="Other">Other Specialized Program</MenuItem>
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  fullWidth
                  required
                  label="Surname (BLOCK LETTERS) *"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  placeholder="PATIL / SHAH"
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  fullWidth
                  required
                  label="First Name (BLOCK LETTERS) *"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  placeholder="RAHUL / PRIYA"
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  fullWidth
                  label="Father's / Middle Name"
                  name="middleName"
                  value={formData.middleName}
                  onChange={handleInputChange}
                  placeholder="SURESH"
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Candidate Name in Devnagari (मराठी नाव)"
                  name="nameDevnagari"
                  value={formData.nameDevnagari}
                  onChange={handleInputChange}
                  placeholder="उदा. राहुल सुरेश पाटील"
                  helperText="देवनागरी लिपीत संपूर्ण नाव (मराठी)"
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  required
                  label="Mother's Name *"
                  name="motherName"
                  value={formData.motherName}
                  onChange={handleInputChange}
                  placeholder="Mother's Full Name"
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  fullWidth
                  required
                  type="date"
                  label="Date of Birth *"
                  name="dob"
                  value={formData.dob}
                  onChange={handleInputChange}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  select
                  fullWidth
                  label="Gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                >
                  {GENDERS.map((g) => (
                    <MenuItem key={g} value={g}>{g}</MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  select
                  fullWidth
                  label="Blood Group"
                  name="bloodGroup"
                  value={formData.bloodGroup}
                  onChange={handleInputChange}
                >
                  {BLOOD_GROUPS.map((b) => (
                    <MenuItem key={b} value={b}>{b}</MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  fullWidth
                  label="Place of Birth (City / Village)"
                  name="birthPlaceCity"
                  value={formData.birthPlaceCity}
                  onChange={handleInputChange}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  fullWidth
                  label="Birth State"
                  name="birthPlaceState"
                  value={formData.birthPlaceState}
                  onChange={handleInputChange}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  fullWidth
                  label="Birth Country"
                  name="birthPlaceCountry"
                  value={formData.birthPlaceCountry}
                  onChange={handleInputChange}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  required
                  label="Candidate Mobile No. *"
                  name="contactNo"
                  value={formData.contactNo}
                  onChange={handleInputChange}
                  placeholder="10-digit mobile number"
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  required
                  type="email"
                  label="Candidate Personal Email ID *"
                  name="personalEmail"
                  value={formData.personalEmail}
                  onChange={handleInputChange}
                  placeholder="student@example.com"
                  helperText="Official login credentials & notifications will be delivered to this email."
                />
              </Grid>

              {/* Passport Photo Upload */}
              <Grid size={{ xs: 12 }}>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2.5,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 3,
                    borderRadius: 2,
                    bgcolor: '#f8fafc',
                    flexWrap: 'wrap'
                  }}
                >
                  {formData.photoUrl ? (
                    <Box
                      component="img"
                      src={formData.photoUrl}
                      alt="Candidate Photo"
                      sx={{ width: 100, height: 115, objectFit: 'cover', borderRadius: 1.5, border: '2px solid #088395' }}
                    />
                  ) : (
                    <Box
                      sx={{
                        width: 100,
                        height: 115,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: '#e2e8f0',
                        borderRadius: 1.5,
                        border: '2px dashed #94a3b8'
                      }}
                    >
                      <PersonIcon sx={{ fontSize: 40, color: '#94a3b8' }} />
                    </Box>
                  )}
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      Passport Size Photograph
                    </Typography>
                    <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
                      Upload recent passport size photo with plain background (JPG or PNG, max 2MB).
                    </Typography>
                    <Button
                      variant="contained"
                      component="label"
                      size="small"
                      startIcon={<UploadIcon />}
                      disabled={photoUploading}
                      sx={{ bgcolor: '#088395' }}
                    >
                      {photoUploading ? 'Uploading...' : formData.photoUrl ? 'Replace Photo' : 'Upload Photo'}
                      <input type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
                    </Button>
                  </Box>
                </Paper>
              </Grid>
            </Grid>
          </Paper>
        )}

        {/* ========================================================= */}
        {/* STEP 2: PARENT & CORRESPONDENCE DETAILS                  */}
        {/* ========================================================= */}
        {activeStep === 1 && (
          <Paper elevation={2} sx={{ p: 4, borderRadius: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <HomeIcon sx={{ color: '#088395', fontSize: 28 }} />
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#0a4d68' }}>
                Step 2: Parent, Guardian & Correspondence Details
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Enter permanent address and parent/guardian contact details for institutional communication.
            </Typography>

            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  required
                  label="Parent / Primary Guardian Full Name *"
                  name="parentName"
                  value={formData.parentName}
                  onChange={handleInputChange}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  fullWidth
                  required
                  label="Parent Mobile No. *"
                  name="parentMobile"
                  value={formData.parentMobile}
                  onChange={handleInputChange}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  fullWidth
                  label="Parent Alternate Mobile No."
                  name="parentAltMobile"
                  value={formData.parentAltMobile}
                  onChange={handleInputChange}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Parent Email ID"
                  type="email"
                  name="parentEmail"
                  value={formData.parentEmail}
                  onChange={handleInputChange}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  fullWidth
                  label="Annual Family Income (₹)"
                  name="annualIncome"
                  type="number"
                  value={formData.annualIncome}
                  onChange={handleInputChange}
                  placeholder="e.g. 450000"
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  fullWidth
                  label="Nationality"
                  name="nationality"
                  value={formData.nationality}
                  onChange={handleInputChange}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  select
                  fullWidth
                  label="Region Type"
                  name="region"
                  value={formData.region}
                  onChange={handleInputChange}
                >
                  {REGIONS.map((r) => (
                    <MenuItem key={r} value={r}>{r}</MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  select
                  fullWidth
                  label="Marital Status"
                  name="maritalStatus"
                  value={formData.maritalStatus}
                  onChange={handleInputChange}
                >
                  {MARITAL_STATUSES.map((m) => (
                    <MenuItem key={m} value={m}>{m}</MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  required
                  multiline
                  rows={2}
                  label="Permanent Address (House No., Street, Area) *"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  fullWidth
                  label="Taluka"
                  name="addressTaluka"
                  value={formData.addressTaluka}
                  onChange={handleInputChange}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  fullWidth
                  label="District"
                  name="addressDistrict"
                  value={formData.addressDistrict}
                  onChange={handleInputChange}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  fullWidth
                  label="State"
                  name="addressState"
                  value={formData.addressState}
                  onChange={handleInputChange}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  fullWidth
                  label="PIN Code"
                  name="addressPin"
                  value={formData.addressPin}
                  onChange={handleInputChange}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formData.hasLocalGuardian}
                      name="hasLocalGuardian"
                      onChange={handleInputChange}
                    />
                  }
                  label="Candidate has a Local Guardian residing in Pune"
                />
              </Grid>

              {formData.hasLocalGuardian && (
                <>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      fullWidth
                      label="Local Guardian Name"
                      name="localGuardianName"
                      value={formData.localGuardianName}
                      onChange={handleInputChange}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      fullWidth
                      label="Local Guardian Contact No."
                      name="localGuardianContact"
                      value={formData.localGuardianContact}
                      onChange={handleInputChange}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      fullWidth
                      label="Local Guardian Address in Pune"
                      name="localGuardianAddress"
                      value={formData.localGuardianAddress}
                      onChange={handleInputChange}
                    />
                  </Grid>
                </>
              )}
            </Grid>
          </Paper>
        )}

        {/* ========================================================= */}
        {/* STEP 3: RESERVATION, CATEGORY & MINORITY DETAILS         */}
        {/* ========================================================= */}
        {activeStep === 2 && (
          <Paper elevation={2} sx={{ p: 4, borderRadius: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <AssignmentIcon sx={{ color: '#088395', fontSize: 28 }} />
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#0a4d68' }}>
                Step 3: Reservation, Category & Minority Details
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Specify category classification, religion, caste, and institutional seat quota as allotted in CAP round.
            </Typography>

            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  select
                  fullWidth
                  required
                  label="Admission Seat Type / Quota *"
                  name="seatType"
                  value={formData.seatType}
                  onChange={handleInputChange}
                >
                  {config.seatTypes.map((st) => (
                    <MenuItem key={st} value={st}>{st}</MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  select
                  fullWidth
                  required
                  label="Candidate Category *"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                >
                  {config.categories.map((c) => (
                    <MenuItem key={c} value={c}>{c}</MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  fullWidth
                  label="Religion"
                  name="religion"
                  value={formData.religion}
                  onChange={handleInputChange}
                  placeholder="Hindu / Muslim / Jain / etc."
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  fullWidth
                  label="Caste / Sub-Caste Name"
                  name="caste"
                  value={formData.caste}
                  onChange={handleInputChange}
                  placeholder="e.g. Maratha / Mali / Brahmin"
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  fullWidth
                  label="Mother Tongue"
                  name="motherTongue"
                  value={formData.motherTongue}
                  onChange={handleInputChange}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={formData.isLinguisticMinority}
                        name="isLinguisticMinority"
                        onChange={handleInputChange}
                      />
                    }
                    label="Belongs to Linguistic Minority"
                  />
                  <Typography variant="caption" color="text.secondary" display="block">
                    Check if eligible for linguistic minority seats in Maharashtra.
                  </Typography>
                </Paper>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={formData.isReligiousMinority}
                        name="isReligiousMinority"
                        onChange={handleInputChange}
                      />
                    }
                    label="Belongs to Religious Minority"
                  />
                  {formData.isReligiousMinority && (
                    <TextField
                      size="small"
                      fullWidth
                      sx={{ mt: 1 }}
                      label="Religious Minority Type"
                      name="religiousMinorityType"
                      placeholder="Muslim / Christian / Sikh / Jain / Buddhist / Parsi"
                      value={formData.religiousMinorityType}
                      onChange={handleInputChange}
                    />
                  )}
                </Paper>
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={formData.isDisability}
                        name="isDisability"
                        onChange={handleInputChange}
                      />
                    }
                    label="Person with Disability (PWD / Physically Handicapped)"
                  />
                  {formData.isDisability && (
                    <TextField
                      size="small"
                      fullWidth
                      sx={{ mt: 1 }}
                      label="Disability Type & Percentage (%)"
                      name="disabilityDetails"
                      placeholder="e.g. Locomotor Disability 45%"
                      value={formData.disabilityDetails}
                      onChange={handleInputChange}
                    />
                  )}
                </Paper>
              </Grid>
            </Grid>
          </Paper>
        )}

        {/* ========================================================= */}
        {/* STEP 4: ACADEMICS, ENTRANCE & DOCUMENT VERIFICATION      */}
        {/* ========================================================= */}
        {activeStep === 3 && (
          <Paper elevation={2} sx={{ p: 4, borderRadius: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <ArticleIcon sx={{ color: '#088395', fontSize: 28 }} />
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#0a4d68' }}>
                Step 4: Academic Records, Entrance Examination & Document Verification
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Provide Academic Bank of Credits (ABC ID), entrance exam score, academic qualifications, and upload required documents.
            </Typography>

            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="ABC ID (Academic Bank of Credits)"
                  name="abcId"
                  value={formData.abcId}
                  onChange={handleInputChange}
                  placeholder="12-digit APAAR / ABC ID"
                  helperText="Required under NEP 2020 for credit transfers."
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Anti-Ragging Reference Number"
                  name="antiRaggingRefNo"
                  value={formData.antiRaggingRefNo}
                  onChange={handleInputChange}
                  placeholder="e.g. AR-2026-94812"
                  helperText="National Anti-Ragging Undertaking registration reference."
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Divider sx={{ my: 1 }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0a4d68', mb: 1.5 }}>
                  Entrance Examination Details
                </Typography>
              </Grid>

              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  select
                  fullWidth
                  label="Entrance Exam"
                  name="entranceExamType"
                  value={formData.entranceExamType}
                  onChange={handleInputChange}
                >
                  <MenuItem value="MHT-CET">MHT-CET</MenuItem>
                  <MenuItem value="JEE-Main">JEE-Main</MenuItem>
                  <MenuItem value="GATE">GATE</MenuItem>
                  <MenuItem value="CEED">CEED</MenuItem>
                  <MenuItem value="UCET">UCET / Other</MenuItem>
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  fullWidth
                  label="Exam Roll No. / Seat No."
                  name="entranceRollNo"
                  value={formData.entranceRollNo}
                  onChange={handleInputChange}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  fullWidth
                  label="Percentile / Score"
                  name="entrancePercentile"
                  value={formData.entrancePercentile}
                  onChange={handleInputChange}
                  placeholder="e.g. 99.45"
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  fullWidth
                  label="State / All India Merit Rank"
                  name="entranceRank"
                  value={formData.entranceRank}
                  onChange={handleInputChange}
                  placeholder="e.g. 142"
                />
              </Grid>

              {/* Past Academic Qualifications */}
              <Grid size={{ xs: 12 }}>
                <Divider sx={{ my: 1 }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0a4d68', mb: 1.5 }}>
                  Past Academic History
                </Typography>
                <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                  <Table size="small">
                    <TableHead sx={{ bgcolor: '#f8fafc' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>Examination</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Board / University</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Year</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>School / College Name</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Percentage / CGPA</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600 }}>SSC (10th Std) *</TableCell>
                        <TableCell>
                          <TextField size="small" fullWidth name="sscBoard" placeholder="Maharashtra State Board" value={formData.sscBoard} onChange={handleInputChange} />
                        </TableCell>
                        <TableCell sx={{ width: 100 }}>
                          <TextField size="small" fullWidth name="sscYear" placeholder="2022" value={formData.sscYear} onChange={handleInputChange} />
                        </TableCell>
                        <TableCell>
                          <TextField size="small" fullWidth name="sscInstitute" placeholder="High School Name" value={formData.sscInstitute} onChange={handleInputChange} />
                        </TableCell>
                        <TableCell sx={{ width: 120 }}>
                          <TextField size="small" fullWidth name="sscPercentage" placeholder="92.40%" value={formData.sscPercentage} onChange={handleInputChange} />
                        </TableCell>
                      </TableRow>

                      <TableRow>
                        <TableCell sx={{ fontWeight: 600 }}>HSC (12th) / Diploma *</TableCell>
                        <TableCell>
                          <TextField size="small" fullWidth name="hscBoard" placeholder="MSBSHSE / MSBTE" value={formData.hscBoard} onChange={handleInputChange} />
                        </TableCell>
                        <TableCell sx={{ width: 100 }}>
                          <TextField size="small" fullWidth name="hscYear" placeholder="2024" value={formData.hscYear} onChange={handleInputChange} />
                        </TableCell>
                        <TableCell>
                          <TextField size="small" fullWidth name="hscInstitute" placeholder="Junior College / Polytechnic" value={formData.hscInstitute} onChange={handleInputChange} />
                        </TableCell>
                        <TableCell sx={{ width: 120 }}>
                          <TextField size="small" fullWidth name="hscPercentage" placeholder="88.60%" value={formData.hscPercentage} onChange={handleInputChange} />
                        </TableCell>
                      </TableRow>

                      <TableRow>
                        <TableCell sx={{ fontWeight: 600 }}>Graduation (for PG)</TableCell>
                        <TableCell>
                          <TextField size="small" fullWidth name="gradUniversity" placeholder="Savitribai Phule Pune Univ" value={formData.gradUniversity} onChange={handleInputChange} />
                        </TableCell>
                        <TableCell sx={{ width: 100 }}>
                          <TextField size="small" fullWidth name="gradYear" placeholder="2026" value={formData.gradYear} onChange={handleInputChange} />
                        </TableCell>
                        <TableCell>
                          <TextField size="small" fullWidth name="gradInstitute" placeholder="Degree College Name" value={formData.gradInstitute} onChange={handleInputChange} />
                        </TableCell>
                        <TableCell sx={{ width: 120 }}>
                          <TextField size="small" fullWidth name="gradPercentage" placeholder="8.5 CGPA" value={formData.gradPercentage} onChange={handleInputChange} />
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              </Grid>

              {/* Document Uploads Checklist */}
              <Grid size={{ xs: 12 }}>
                <Divider sx={{ my: 1.5 }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0a4d68', mb: 1 }}>
                  Required Document Uploads Checklist (PDF / JPG / PNG)
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
                  Upload scanned copies of certificates. If any document is temporarily unavailable, list it below under the digital undertaking.
                </Typography>

                <Grid container spacing={2}>
                  {REQUIRED_DOC_TYPES.map((docType) => {
                    const uploaded = formData.documents.find((d: any) => d.docType === docType);
                    return (
                      <Grid key={docType} size={{ xs: 12, sm: 6 }}>
                        <Paper
                          variant="outlined"
                          sx={{
                            p: 1.5,
                            borderRadius: 2,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            bgcolor: uploaded ? '#f0fdf4' : '#ffffff',
                            borderColor: uploaded ? '#86efac' : '#e2e8f0'
                          }}
                        >
                          <Box sx={{ maxWidth: '65%' }}>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {docType}
                            </Typography>
                            {uploaded ? (
                              <Typography variant="caption" color="success.main" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <CheckCircleIcon fontSize="inherit" /> Uploaded
                              </Typography>
                            ) : (
                              <Typography variant="caption" color="text.secondary">
                                Pending upload
                              </Typography>
                            )}
                          </Box>

                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {uploaded ? (
                              <>
                                <Tooltip title="Preview">
                                  <IconButton
                                    size="small"
                                    color="primary"
                                    onClick={() => window.open(uploaded.url, '_blank')}
                                  >
                                    <VisibilityIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Remove">
                                  <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => handleRemoveDocument(docType)}
                                  >
                                    <DeleteIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              </>
                            ) : (
                              <Button
                                variant="outlined"
                                component="label"
                                size="small"
                                disabled={uploadingDoc === docType}
                                startIcon={<UploadIcon />}
                                sx={{ textTransform: 'none' }}
                              >
                                {uploadingDoc === docType ? 'Uploading...' : 'Upload'}
                                <input
                                  type="file"
                                  accept=".pdf,image/*"
                                  hidden
                                  onChange={(e) => handleDocumentUpload(e, docType)}
                                />
                              </Button>
                            )}
                          </Box>
                        </Paper>
                      </Grid>
                    );
                  })}
                </Grid>
              </Grid>

              {/* Digital Undertaking */}
              <Grid size={{ xs: 12 }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    mt: 2,
                    borderRadius: 2.5,
                    bgcolor: '#fffbeb',
                    border: '1px solid #fde68a'
                  }}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#92400e', mb: 1 }}>
                    Digital Undertaking for Pending Documents
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    label="List of Pending Documents (if any)"
                    name="pendingDocuments"
                    placeholder="e.g. Migration Certificate, Non-Creamy Layer"
                    value={formData.pendingDocuments}
                    onChange={handleInputChange}
                    sx={{ mb: 1.5, bgcolor: 'white' }}
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={formData.undertakingAgreed}
                        name="undertakingAgreed"
                        onChange={handleInputChange}
                        color="warning"
                      />
                    }
                    label={
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#78350f' }}>
                        I hereby declare that all information furnished is authentic. In case of any pending documents listed above, I undertake to submit the originals to the Admission Authority within 30 days, failing which my provisional admission may stand cancelled.
                      </Typography>
                    }
                  />
                </Paper>
              </Grid>
            </Grid>
          </Paper>
        )}

        {/* ========================================================= */}
        {/* STEP 5: REVIEW & SUBMIT SUMMARY                          */}
        {/* ========================================================= */}
        {activeStep === 4 && (
          <Paper elevation={2} sx={{ p: 4, borderRadius: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <CheckCircleIcon sx={{ color: '#088395', fontSize: 28 }} />
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#0a4d68' }}>
                Step 5: Review Application Summary
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Please review all entered details before final submission. Once submitted, your application will be verified by the Central Admission Authority.
            </Typography>

            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 8 }}>
                <Card variant="outlined" sx={{ borderRadius: 2, mb: 2 }}>
                  <CardContent>
                    <Typography variant="subtitle2" color="primary" sx={{ fontWeight: 700, mb: 1 }}>
                      Applicant & Degree Program
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      {formData.firstName} {formData.middleName} {formData.lastName}
                    </Typography>
                    {formData.nameDevnagari && (
                      <Typography variant="subtitle1" color="text.secondary" sx={{ fontWeight: 600 }}>
                        {formData.nameDevnagari}
                      </Typography>
                    )}
                    <Typography variant="body2" color="text.secondary">
                      Department: <strong>{formData.department}</strong> | Program: <strong>{formData.program}</strong> | Year: {formData.admissionYear}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Mother's Name: {formData.motherName} | DOB: {formData.dob} | Gender: {formData.gender} | Blood: {formData.bloodGroup}
                    </Typography>
                  </CardContent>
                </Card>

                <Card variant="outlined" sx={{ borderRadius: 2, mb: 2 }}>
                  <CardContent>
                    <Typography variant="subtitle2" color="primary" sx={{ fontWeight: 700, mb: 1 }}>
                      Parent & Correspondence
                    </Typography>
                    <Typography variant="body2">
                      <strong>Parent:</strong> {formData.parentName} ({formData.parentMobile})
                    </Typography>
                    <Typography variant="body2">
                      <strong>Email:</strong> {formData.personalEmail} | <strong>Mobile:</strong> {formData.contactNo}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Permanent Address:</strong> {formData.address}, Tal. {formData.addressTaluka || '—'}, Dist. {formData.addressDistrict || '—'}, PIN {formData.addressPin || '—'}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Annual Income:</strong> {formData.annualIncome ? `₹${Number(formData.annualIncome).toLocaleString()}` : 'Not Specified'}
                    </Typography>
                  </CardContent>
                </Card>

                <Card variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardContent>
                    <Typography variant="subtitle2" color="primary" sx={{ fontWeight: 700, mb: 1 }}>
                      Seat Allocation & Quota
                    </Typography>
                    <Typography variant="body2">
                      <strong>Seat Type:</strong> {formData.seatType} | <strong>Category:</strong> {formData.category} | <strong>Quota:</strong> {formData.quota}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Religion:</strong> {formData.religion} | <strong>Caste:</strong> {formData.caste || '—'} | <strong>Mother Tongue:</strong> {formData.motherTongue}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Entrance Exam:</strong> {formData.entranceExamType} (Roll: {formData.entranceRollNo || '—'}) | Score: {formData.entrancePercentile || formData.entranceScore || '—'} | Rank: {formData.entranceRank || '—'}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, bgcolor: '#f8fafc', height: '100%' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
                    Attached Documents ({formData.documents.length})
                  </Typography>
                  {formData.documents.length === 0 ? (
                    <Typography variant="caption" color="text.secondary">
                      No documents uploaded. Admitting under digital undertaking.
                    </Typography>
                  ) : (
                    <Stack spacing={1}>
                      {formData.documents.map((d: any) => (
                        <Box key={d.docType} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <CheckCircleIcon sx={{ fontSize: 16, color: '#059669' }} />
                          <Typography variant="caption" sx={{ fontWeight: 600 }}>
                            {d.docType}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  )}

                  {formData.pendingDocuments && (
                    <Box sx={{ mt: 2, pt: 1.5, borderTop: '1px dashed #cbd5e1' }}>
                      <Typography variant="caption" color="warning.main" sx={{ fontWeight: 700 }}>
                        Pending Documents:
                      </Typography>
                      <Typography variant="caption" display="block" color="text.secondary">
                        {formData.pendingDocuments}
                      </Typography>
                    </Box>
                  )}
                </Paper>
              </Grid>
            </Grid>
          </Paper>
        )}

        {/* ========================================================= */}
        {/* SUCCESS CONFIRMATION SCREEN                              */}
        {/* ========================================================= */}
        {activeStep === STEPS.length && submittedData && (
          <Paper elevation={3} sx={{ p: 5, borderRadius: 3, textAlign: 'center', bgcolor: '#ffffff' }}>
            <CheckCircleIcon sx={{ fontSize: 80, color: '#059669', mb: 2 }} />
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#0a4d68', mb: 1 }}>
              Admission Application Submitted!
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              Your application has been logged into the FIMS Central Admission System.
            </Typography>

            <Box
              sx={{
                display: 'inline-block',
                p: 2.5,
                borderRadius: 2,
                bgcolor: '#f0fdf4',
                border: '2px dashed #059669',
                mb: 3
              }}
            >
              <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
                Official Application Number
              </Typography>
              <Typography variant="h3" sx={{ fontWeight: 900, color: '#047857' }}>
                {submittedData.applicationNo}
              </Typography>
            </Box>

            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto', mb: 4 }}>
              Please quote this Application Number for all correspondence with the COEP Technological University Admission Cell. An acknowledgment slip has been prepared.
            </Typography>

            <Stack direction="row" spacing={2} justifyContent="center">
              <Button
                variant="contained"
                startIcon={<PrintIcon />}
                onClick={() => window.print()}
                sx={{ bgcolor: '#088395', px: 3, py: 1.2, fontWeight: 700, borderRadius: 2 }}
              >
                Print / Save Admission Slip
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate('/')}
                sx={{ px: 3, py: 1.2, fontWeight: 600, borderRadius: 2 }}
              >
                Return to Home
              </Button>
            </Stack>
          </Paper>
        )}

        {/* Navigation Actions */}
        {activeStep < STEPS.length && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
            <Button
              variant="outlined"
              onClick={handleBack}
              disabled={activeStep === 0}
              startIcon={<ArrowBackIcon />}
              sx={{ borderRadius: 2, px: 3, fontWeight: 600 }}
            >
              Back
            </Button>

            {activeStep === STEPS.length - 1 ? (
              <Button
                variant="contained"
                onClick={handleSubmitApplication}
                disabled={submitting}
                endIcon={submitting ? <CircularProgress size={18} color="inherit" /> : <SendIcon />}
                sx={{ bgcolor: '#059669', '&:hover': { bgcolor: '#047857' }, borderRadius: 2, px: 4, py: 1.2, fontWeight: 700 }}
              >
                {submitting ? 'Submitting Application...' : 'Confirm & Submit Application'}
              </Button>
            ) : (
              <Button
                variant="contained"
                onClick={handleNext}
                endIcon={<ArrowForwardIcon />}
                sx={{ bgcolor: '#088395', '&:hover': { bgcolor: '#0a4d68' }, borderRadius: 2, px: 3.5, py: 1, fontWeight: 700 }}
              >
                Continue to {STEPS[activeStep + 1]}
              </Button>
            )}
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default PublicAdmissionApply;
