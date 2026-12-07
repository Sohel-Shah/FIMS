// client/src/pages/profile/sections/PersonalInfoForm.tsx
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Box, TextField, Button, MenuItem, Alert, Snackbar, CircularProgress,
  Avatar, IconButton, Typography, Paper, Divider
} from '@mui/material';
import Grid from '@mui/material/Grid'; // Updated to Grid2
import PhotoCamera from '@mui/icons-material/PhotoCamera';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

import { useProfile } from '../ProfileContext';

// Helper: Calculate Age
const calculateAge = (dobString: string) => {
  if (!dobString) return '';
  const today = new Date();
  const birthDate = new Date(dobString);
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
  return age;
};

const DEPARTMENTS = [
  "Computer Engineering", "Mechanical Engineering", "Civil Engineering",
  "Electrical Engineering", "E&TC Engineering", "Instrumentation & Control",
  "Mathematics", "Physics", "Chemistry"
];

const DESIGNATIONS = [
  "Professor",
  "Associate Professor",
  "Assistant Professor",
  "Professor of Practice",
  "Tenure Assistant Professor",
  "Assistant Professor (Contractual)",
  "Emeritus Professor",
  "Adjunct Faculty",
  "Visiting Faculty",
  "Lab Assistant",
  "Storekeeper",
  "Clerk",
  "Peon"
];
const ASSOCIATION_TYPES = ["Regular", "Contract", "Ad-hoc"];
const CONTRACT_TYPES = ["Full Time", "Part Time", "Hourly Based", "-"];
const HIGHEST_QUALIFICATIONS = [
  "BE/BTech",
  "ME/MTech",
  "MS",
  "PhD",
  "Other"
];

const PersonalInfoForm = () => {
  const { facultyId, refreshProfile } = useProfile();
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // State to hold SELECTED files (before upload)
  const [selectedFiles, setSelectedFiles] = useState<{
    photo: File | null,
    aadhar: File | null,
    pan: File | null
  }>({ photo: null, aadhar: null, pan: null });

  // State to hold PREVIEW URLs (either from DB or local selection)
  const [urls, setUrls] = useState({ photo: '', aadhar: '', pan: '' });

  const token = useSelector((state: RootState) => state.auth.token);
  const { register, handleSubmit, watch, reset, setValue } = useForm();

  // Watchers
  const dobValue = watch("dob");
  const [age, setAge] = useState<number | string>('');
  const associationType = watch("natureOfAssociation");
  const isAssociated = watch("currentlyAssociated");
  const highestQualSelect = watch("highestQualSelect");

  useEffect(() => {
    if (dobValue) setAge(calculateAge(dobValue));
  }, [dobValue]);

  // Helper to normalize legacy qualification text to standard options
  const normalizeQualification = (val: string) => {
    if (!val) return { select: '', custom: '' };
    const v = val.trim();
    const vUpper = v.toUpperCase().replace(/\./g, '');
    if (vUpper === 'PHD' || vUpper === 'DOCTORATE' || vUpper.includes('PHD')) {
      return { select: 'PhD', custom: '' };
    }
    if (vUpper === 'BE/BTECH' || vUpper === 'BE' || vUpper === 'BTECH' || vUpper.includes('BTECH') || vUpper.includes('B.E')) {
      return { select: 'BE/BTech', custom: '' };
    }
    if (vUpper === 'ME/MTECH' || vUpper === 'ME' || vUpper === 'MTECH' || vUpper.includes('MTECH') || vUpper.includes('M.E')) {
      return { select: 'ME/MTech', custom: '' };
    }
    if (vUpper === 'MS' || vUpper === 'M.S') {
      return { select: 'MS', custom: '' };
    }
    if (v === 'Other') {
      return { select: 'Other', custom: '' };
    }
    return { select: 'Other', custom: v };
  };

  // 1. Fetch Existing Data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const url = facultyId ? `/api/profile/${facultyId}` : '/api/profile/me';
        const res = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });
        const d = res.data;

        // Prepare Form Data Object
        const formData: any = {};

        const allFields = [
          'empId', 'firstName', 'middleName', 'lastName', 'spouseName', 'motherName', 'gender', 'caste', 'maritalStatus', 'bloodGroup',
          'contactNo', 'intercomNo', 'universityEmail', 'gmailAccount', 'presentAddress', 'permanentAddress',
          'misNo', 'aicteId', 'dteId', 'gpfNo', 'aadharNo', 'panNo', 'epicNo', 'passportNo',
          'department', 'designation', 'areaOfSpecialization', 'highestQualification', 'highestQualYear', 'payScale',
          'natureOfAssociation', 'contractType', 'currentlyAssociated', 'designationAtJoining', 'apaarId'
        ];

        allFields.forEach(f => {
          formData[f] = d[f] || '';
        });

        // Handle Dates
        const dateFields = ['dob', 'initialDateOfJoining', 'dateOfJoining', 'dateOfRetirement', 'promotionDate', 'dateDesignatedAsProfessor', 'dateOfJoiningDepartment', 'dateOfLeaving'];
        dateFields.forEach(f => {
          if (d[f]) formData[f] = d[f].split('T')[0];
        });

        // Default logic for Contract Type
        if (d.natureOfAssociation === 'Contract' && !d.contractType) {
          formData.contractType = 'Full Time';
        }

        // Handle Highest Qualification dropdown & custom specification
        const rawQual = d.highestQualification || '';
        const parsed = normalizeQualification(rawQual);
        formData.highestQualSelect = parsed.select;
        formData.customHighestQual = parsed.custom;

        // RESET FORM with all data (More robust than setValue in loop)
        reset(formData);

        // Handle File Previews (Use Relative Paths for Proxy/Production)
        // If path exists (e.g. "uploads/file.jpg"), prepend "/" to make it root-relative
        const getUrl = (path: string) => {
          if (!path) return '';
          if (path.startsWith('http')) return path;
          const relativePath = path.startsWith('/') ? path : `/${path}`;
          return relativePath.replace(/\\/g, '/');
        };

        setUrls({
          photo: getUrl(d.photoUrl),
          aadhar: getUrl(d.aadharUrl),
          pan: getUrl(d.panUrl)
        });

      } catch (err) { console.error(err); }
    };
    if (token) fetchData();
  }, [token, reset]);

  // 2. Handle File Selection (Updates State + Local Preview)
  const handleFileChange = (e: any, type: 'photo' | 'aadhar' | 'pan') => {
    const file = e.target.files[0];
    if (file) {
      // 1. Store File Object for Submission
      setSelectedFiles(prev => ({ ...prev, [type]: file }));

      // 2. Create Local Preview URL (Instant Feedback)
      const localUrl = URL.createObjectURL(file);
      setUrls(prev => ({ ...prev, [type]: localUrl }));
    }
  };

  // 3. MAIN SUBMIT HANDLER (Uses FormData)
  const onSubmit = async (data: any) => {
    setLoading(true);

    // Compute actual highestQualification value to save
    let finalHighestQual = '';
    if (data.highestQualSelect === 'Other') {
      finalHighestQual = data.customHighestQual ? data.customHighestQual.trim() : 'Other';
    } else if (data.highestQualSelect) {
      finalHighestQual = data.highestQualSelect;
    }

    // Create FormData object to send Files + Text
    const formData = new FormData();

    // Append all text fields
    Object.keys(data).forEach(key => {
      // Exclude temporary/helper UI fields from being directly sent
      if (key === 'highestQualSelect' || key === 'customHighestQual') return;

      if (key === 'highestQualification') {
        formData.append('highestQualification', finalHighestQual);
        return;
      }

      // Handle dates: send empty string or valid date
      if (['dob', 'initialDateOfJoining', 'dateOfJoining', 'dateOfRetirement', 'promotionDate', 'dateDesignatedAsProfessor', 'dateOfJoiningDepartment', 'dateOfLeaving'].includes(key)) {
        if (data[key]) formData.append(key, data[key]);
      } else {
        formData.append(key, data[key] || '');
      }
    });

    if (!('highestQualification' in data)) {
      formData.append('highestQualification', finalHighestQual);
    }

    // Handle Phone Mapping (Legacy Support)
    formData.append('phone', data.contactNo || '');

    if (facultyId) {
      formData.append('facultyId', facultyId);
    }

    // Append Files (Only if a new one was selected)
    // Note: Field names 'photoUrl', 'aadharUrl', 'panUrl' must match backend route config
    if (selectedFiles.photo) formData.append('photoUrl', selectedFiles.photo);
    if (selectedFiles.aadhar) formData.append('aadharUrl', selectedFiles.aadhar);
    if (selectedFiles.pan) formData.append('panUrl', selectedFiles.pan);

    try {
      const targetUrl = facultyId ? `/api/profile/${facultyId}` : '/api/profile/me';
      const res = await axios.put(targetUrl, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data' // Critical for file upload
        }
      });

      setSuccessMsg("Profile & Documents Saved Successfully!");
      if (refreshProfile) refreshProfile();

      // Update URLs with the new server paths returned
      const d = res.data;

      const getUrl = (path: string) => {
        if (!path) return '';
        if (path.startsWith('http')) return path;
        return `/${path.replace(/\\/g, '/')}`;
      };

      setUrls({
        photo: getUrl(d.photoUrl),
        aadhar: getUrl(d.aadharUrl),
        pan: getUrl(d.panUrl)
      });

      // Clear selected files state
      setSelectedFiles({ photo: null, aadhar: null, pan: null });

    } catch (err) {
      console.error(err);
      alert("Save Failed. Please check all required fields.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ mt: 2 }}>
      <Grid container spacing={4}>

        {/* PHOTO SECTION */}
        <Grid size={{ xs: 12, md: 3 }}>
          <Paper sx={{ p: 3, textAlign: 'center', height: '100%' }} elevation={3}>
            <Box sx={{ position: 'relative', display: 'inline-block' }}>
              <Avatar src={urls.photo} sx={{ width: 150, height: 150, mb: 2, border: '4px solid #f0f0f0', boxShadow: 2 }} />
              <IconButton color="primary" component="label" sx={{ position: 'absolute', bottom: 10, right: 0, bgcolor: 'white', border: '1px solid #ccc', '&:hover': { bgcolor: '#f5f5f5' } }}>
                <input hidden type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'photo')} />
                <PhotoCamera />
              </IconButton>
            </Box>
            <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>Allowed: JPG, PNG</Typography>
            {selectedFiles.photo && <Typography variant="caption" color="success.main" display="block">New Photo Selected</Typography>}
          </Paper>
        </Grid>

        {/* FORM SECTION */}
        <Grid size={{ xs: 12, md: 9 }}>

          {/* 1. IDENTITY */}
          <Typography variant="h6" color="primary" gutterBottom sx={{ fontWeight: 'bold' }}>1. Personal Identity</Typography>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}><TextField {...register("firstName")} label="First Name" fullWidth required InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField {...register("middleName")} label="Middle Name" fullWidth InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField {...register("lastName")} label="Last Name" fullWidth required InputLabelProps={{ shrink: true }} /></Grid>

            <Grid size={{ xs: 12, sm: 6 }}><TextField {...register("spouseName")} label="Spouse / Wife Name" fullWidth InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField {...register("motherName")} label="Mother Name" fullWidth InputLabelProps={{ shrink: true }} /></Grid>

            <Grid size={{ xs: 12, sm: 4 }}><TextField {...register("gender")} value={watch("gender") || ''} select label="Gender" fullWidth InputLabelProps={{ shrink: true }}><MenuItem value="Male">Male</MenuItem><MenuItem value="Female">Female</MenuItem></TextField></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField {...register("caste")} label="Caste" fullWidth InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField {...register("bloodGroup")} label="Blood Group" fullWidth InputLabelProps={{ shrink: true }} /></Grid>

            <Grid size={{ xs: 12, sm: 4 }}><TextField {...register("dob")} label="Date of Birth" type="date" fullWidth InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField value={age} label="Age" fullWidth disabled InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField {...register("maritalStatus")} value={watch("maritalStatus") || ''} select label="Marital Status" fullWidth InputLabelProps={{ shrink: true }}><MenuItem value="Married">Married</MenuItem><MenuItem value="Unmarried">Unmarried</MenuItem></TextField></Grid>
          </Grid>

          <Divider sx={{ my: 4 }} />

          {/* 2. CONTACT */}
          <Typography variant="h6" color="primary" gutterBottom sx={{ fontWeight: 'bold' }}>2. Contact Details</Typography>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}><TextField {...register("contactNo")} label="Contact No." fullWidth InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField {...register("intercomNo")} label="Intercom No." fullWidth InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField {...register("universityEmail")} label="University Email" fullWidth InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField {...register("gmailAccount")} label="Gmail Account" fullWidth InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField {...register("permanentAddress")} label="Permanent Address" fullWidth InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 12 }}><TextField {...register("presentAddress")} label="Present Address" fullWidth InputLabelProps={{ shrink: true }} /></Grid>
          </Grid>

          <Divider sx={{ my: 4 }} />

          {/* 3. DOCUMENTS */}
          <Typography variant="h6" color="primary" gutterBottom sx={{ fontWeight: 'bold' }}>3. Official Documents & IDs</Typography>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}><TextField {...register("empId")} label="Employee ID" fullWidth required InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField {...register("misNo")} label="MIS No" fullWidth InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField {...register("aicteId")} label="AICTE ID" fullWidth InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField {...register("dteId")} label="DTE ID" fullWidth InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField {...register("gpfNo")} label="GPF/NPS No" fullWidth InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField {...register("passportNo")} label="Passport No" fullWidth InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField {...register("epicNo")} label="EPIC No" fullWidth InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField {...register("apaarId")} label="APAAR ID" fullWidth InputLabelProps={{ shrink: true }} /></Grid>

            {/* AADHAR UPLOAD */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Paper variant="outlined" sx={{ p: 2, bgcolor: '#fafafa', borderColor: selectedFiles.aadhar ? 'primary.main' : 'inherit' }}>
                <Typography variant="subtitle2" gutterBottom>Aadhar Card</Typography>
                <Box display="flex" gap={1} alignItems="center">
                  <TextField {...register("aadharNo")} label="Aadhar No" fullWidth size="small" InputLabelProps={{ shrink: true }} />
                  <Button variant={selectedFiles.aadhar ? "contained" : "outlined"} component="label" size="small" startIcon={selectedFiles.aadhar ? <CheckCircleIcon /> : <CloudUploadIcon />}>
                    {selectedFiles.aadhar ? "Selected" : "Upload"}
                    <input hidden type="file" onChange={(e) => handleFileChange(e, 'aadhar')} accept="application/pdf,image/*" />
                  </Button>
                  {urls.aadhar && (
                    <IconButton href={urls.aadhar} target="_blank" color="primary" title="View Current File">
                      <VisibilityIcon />
                    </IconButton>
                  )}
                </Box>
              </Paper>
            </Grid>

            {/* PAN UPLOAD */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Paper variant="outlined" sx={{ p: 2, bgcolor: '#fafafa', borderColor: selectedFiles.pan ? 'primary.main' : 'inherit' }}>
                <Typography variant="subtitle2" gutterBottom>PAN Card</Typography>
                <Box display="flex" gap={1} alignItems="center">
                  <TextField {...register("panNo")} label="PAN No" fullWidth size="small" InputLabelProps={{ shrink: true }} />
                  <Button variant={selectedFiles.pan ? "contained" : "outlined"} component="label" size="small" startIcon={selectedFiles.pan ? <CheckCircleIcon /> : <CloudUploadIcon />}>
                    {selectedFiles.pan ? "Selected" : "Upload"}
                    <input hidden type="file" onChange={(e) => handleFileChange(e, 'pan')} accept="application/pdf,image/*" />
                  </Button>
                  {urls.pan && (
                    <IconButton href={urls.pan} target="_blank" color="primary" title="View Current File">
                      <VisibilityIcon />
                    </IconButton>
                  )}
                </Box>
              </Paper>
            </Grid>
          </Grid>

          <Divider sx={{ my: 4 }} />

          {/* 4. PROFESSIONAL */}
          <Typography variant="h6" color="primary" gutterBottom sx={{ fontWeight: 'bold' }}>4. Professional Details</Typography>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField {...register("department")} value={watch("department") || ''} select label="Department" fullWidth required InputLabelProps={{ shrink: true }}>
                {DEPARTMENTS.map((opt) => <MenuItem key={opt} value={opt}>{opt}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField {...register("designation")} value={watch("designation") || ''} select label="Current Designation" fullWidth required InputLabelProps={{ shrink: true }}>
                {DESIGNATIONS.map((opt) => <MenuItem key={opt} value={opt}>{opt}</MenuItem>)}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: highestQualSelect === 'Other' ? 12 : 6 }}>
              <TextField {...register("areaOfSpecialization")} label="Area of Specialization" fullWidth InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid size={{ xs: 12, sm: highestQualSelect === 'Other' ? 4 : 3 }}>
              <TextField
                {...register("highestQualSelect")}
                value={watch("highestQualSelect") || ''}
                onChange={(e) => {
                  setValue("highestQualSelect", e.target.value, { shouldValidate: true, shouldDirty: true });
                }}
                select
                label="Highest Qual."
                fullWidth
                InputLabelProps={{ shrink: true }}
              >
                {HIGHEST_QUALIFICATIONS.map((opt) => (
                  <MenuItem key={opt} value={opt}>
                    {opt}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            {highestQualSelect === 'Other' && (
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  {...register("customHighestQual")}
                  label="Specify Qualification"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
            )}
            <Grid size={{ xs: 12, sm: highestQualSelect === 'Other' ? 4 : 3 }}>
              <TextField {...register("highestQualYear")} label="Passing Year" fullWidth InputLabelProps={{ shrink: true }} />
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}><TextField {...register("initialDateOfJoining")} label="1st Joining Date (Any)" type="date" fullWidth InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField {...register("dateOfJoining")} label="Date of Joining COEP" type="date" fullWidth required InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField {...register("promotionDate")} label="Last Promotion Date" type="date" fullWidth InputLabelProps={{ shrink: true }} /></Grid>

            <Grid size={{ xs: 12, sm: 4 }}><TextField {...register("dateOfRetirement")} label="Date of Retirement" type="date" fullWidth InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 12, sm: 8 }}><TextField {...register("payScale")} label="Scale of Pay / Band & Grade Pay" fullWidth InputLabelProps={{ shrink: true }} /></Grid>
          </Grid>

          <Divider sx={{ my: 4 }} />

          {/* 5. ASSOCIATION */}
          <Typography variant="h6" color="primary" gutterBottom sx={{ fontWeight: 'bold' }}>5. Association & NBA Details</Typography>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}><TextField {...register("designationAtJoining")} label="Designation At Joining" fullWidth InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField {...register("natureOfAssociation")} value={watch("natureOfAssociation") || ''} select label="Nature of Association" fullWidth InputLabelProps={{ shrink: true }}>
                {ASSOCIATION_TYPES.map((opt) => <MenuItem key={opt} value={opt}>{opt}</MenuItem>)}
              </TextField>
            </Grid>

            {associationType === 'Contract' && (
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField {...register("contractType")} value={watch("contractType") || ''} select label="Contract Type" fullWidth InputLabelProps={{ shrink: true }}>
                  {CONTRACT_TYPES.map((opt) => <MenuItem key={opt} value={opt}>{opt}</MenuItem>)}
                </TextField>
              </Grid>
            )}

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField {...register("currentlyAssociated")} value={watch("currentlyAssociated") || ''} select label="Currently Associated?" fullWidth InputLabelProps={{ shrink: true }}>
                <MenuItem value="Yes">Yes</MenuItem>
                <MenuItem value="No">No</MenuItem>
              </TextField>
            </Grid>

            {isAssociated === 'No' && (
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField {...register("dateOfLeaving")} label="Date of Leaving" type="date" fullWidth InputLabelProps={{ shrink: true }} />
              </Grid>
            )}

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField {...register("dateDesignatedAsProfessor")} label="Date Promoted as Prof/Assoc." type="date" fullWidth InputLabelProps={{ shrink: true }} />
            </Grid>

            <Grid size={{ xs: 12, sm: 8 }}>
              <TextField
                {...register("dateOfJoiningDepartment")}
                label="Date of Joining in the Department (in case of transfer from one Department to another)"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 5, mb: 2 }}>
            <Button type="submit" variant="contained" size="large" fullWidth disabled={loading} sx={{ py: 1.5, fontSize: '1.1rem' }}>
              {loading ? <CircularProgress size={26} color="inherit" /> : "Save Full Profile"}
            </Button>
          </Box>
        </Grid>
      </Grid>

      <Snackbar open={!!successMsg} autoHideDuration={6000} onClose={() => setSuccessMsg('')}>
        <Alert severity="success" sx={{ width: '100%' }}>{successMsg}</Alert>
      </Snackbar>
    </Box>
  );
};

export default PersonalInfoForm;