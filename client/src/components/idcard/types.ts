// client/src/components/idcard/types.ts

export type IDCardRole = 'student' | 'faculty' | 'staff';

export interface IDCardPersonData {
  id: string;
  name: string;
  idNumber: string; // MIS No. / PRN / Emp ID
  roleLabel: string; // Post / Role / Designation
  department: string;
  photoUrl?: string;
  address?: string;
  dob?: string; // YYYY/MM/DD
  bloodGroup?: string;
  identificationMark?: string;
  contactNo?: string;
  email?: string;
  emergencyContact?: string;
  roleType?: IDCardRole;
}

export const formatDateSlash = (dateInput?: string | Date | null): string => {
  if (!dateInput) return '—';
  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return String(dateInput);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}/${mm}/${dd}`;
  } catch {
    return String(dateInput);
  }
};

export const normalizeStudentToIDCard = (student: any): IDCardPersonData => {
  if (!student) {
    return {
      id: '',
      name: '',
      idNumber: '',
      roleLabel: 'Student',
      department: ''
    };
  }

  const app = student.admissionApplication || {};

  const nameParts = [
    student.firstName || app.firstName || '',
    student.middleName || app.middleName || '',
    student.lastName || app.lastName || ''
  ].filter(Boolean);

  const fullName = nameParts.join(' ').trim() || student.name || 'Student Name';

  // Construct structured address
  const addrParts = [
    student.address || app.permanentAddress || app.address,
    student.addressTaluka || app.addressTaluka,
    student.addressDistrict || app.addressDistrict || app.district,
    student.addressState || app.addressState || 'Maharashtra',
    student.addressPin || app.addressPin
  ].filter(Boolean);

  const address = addrParts.length > 0
    ? addrParts.join(', ')
    : 'Shivajinagar, Pune 411005, Maharashtra.';

  // Post / Role
  const degree = student.program || 'B.Tech';
  const year = student.currentYear ? `(${student.currentYear})` : '';
  const roleLabel = `${degree} Student ${year}`.trim();

  return {
    id: student.id || student.prn || '',
    name: fullName,
    idNumber: student.prn || app.applicationNo || 'N/A',
    roleLabel,
    department: student.department || app.department || 'Engineering',
    photoUrl: student.photoUrl || app.photoUrl,
    address,
    dob: formatDateSlash(student.dob || app.dob),
    bloodGroup: student.bloodGroup || app.bloodGroup || 'O+',
    identificationMark: student.identificationMark || app.identificationMark || '-',
    contactNo: student.contactNo || app.candidateMobile || student.user?.email || '-',
    email: student.user?.email || student.email || student.personalEmail || app.candidateEmail || 'student@coeptech.ac.in',
    emergencyContact: student.guardianContact || app.parentMobile || student.contactNo || '020 - 2550 7009',
    roleType: 'student'
  };
};

export const normalizeFacultyToIDCard = (faculty: any): IDCardPersonData => {
  if (!faculty) {
    return {
      id: '',
      name: '',
      idNumber: '',
      roleLabel: 'Faculty',
      department: ''
    };
  }

  const nameParts = [
    faculty.firstName || '',
    faculty.middleName || '',
    faculty.lastName || ''
  ].filter(Boolean);

  const fullName = nameParts.join(' ').trim() || faculty.name || 'Faculty Member';

  const address = faculty.address || faculty.permanentAddress || faculty.communicationAddress ||
    'COEP Technological University Campus, Shivajinagar, Pune 411005, Maharashtra.';

  return {
    id: faculty.id || faculty.empId || '',
    name: fullName,
    idNumber: faculty.empId || faculty.misNo || 'COEP-FAC',
    roleLabel: faculty.designation || (faculty.isHOD ? 'Professor & HOD' : 'Associate Professor'),
    department: faculty.department || 'Engineering Department',
    photoUrl: faculty.photoUrl,
    address,
    dob: formatDateSlash(faculty.dob),
    bloodGroup: faculty.bloodGroup || 'O+',
    identificationMark: faculty.identificationMark || '-',
    contactNo: faculty.contactNo || faculty.phone || faculty.mobile || '-',
    email: faculty.user?.email || faculty.universityEmail || faculty.gmailAccount || 'faculty@coeptech.ac.in',
    emergencyContact: faculty.emergencyContact || faculty.alternateContact || faculty.contactNo || '020 - 2550 7009',
    roleType: 'faculty'
  };
};

export const normalizeStaffToIDCard = (staff: any): IDCardPersonData => {
  if (!staff) {
    return {
      id: '',
      name: '',
      idNumber: '',
      roleLabel: 'Technical Staff',
      department: 'Establishment'
    };
  }

  const nameParts = [
    staff.firstName || '',
    staff.middleName || '',
    staff.lastName || ''
  ].filter(Boolean);

  const fullName = nameParts.join(' ').trim() || staff.name || 'Staff Member';

  return {
    id: staff.id || staff.empId || staff.misNo || '',
    name: fullName,
    idNumber: staff.empId || staff.misNo || '411717366',
    roleLabel: staff.designation || staff.post || staff.role || 'Lab Assistant (Yashaswi)',
    department: staff.department || 'Establishment',
    photoUrl: staff.photoUrl,
    address: staff.address || 'Sultan pura, Jalgaon Jamod, Dist. Buldhana, Maharashtra.',
    dob: formatDateSlash(staff.dob) || '2000/07/13',
    bloodGroup: staff.bloodGroup || 'O+',
    identificationMark: staff.identificationMark || '-',
    contactNo: staff.contactNo || staff.phone || '9119529282',
    email: staff.user?.email || staff.email || 'shahs.mech@coeptech.ac.in',
    emergencyContact: staff.emergencyContact || '7414956442',
    roleType: 'staff'
  };
};

export const normalizePerson = (person: any, roleHint?: IDCardRole): IDCardPersonData => {
  if (!person) return normalizeStudentToIDCard(null);

  // If already normalized
  if (person.idNumber && person.roleLabel && person.department) {
    return person as IDCardPersonData;
  }

  if (roleHint === 'faculty') return normalizeFacultyToIDCard(person);
  if (roleHint === 'staff') return normalizeStaffToIDCard(person);
  if (roleHint === 'student') return normalizeStudentToIDCard(person);

  // Detect by fields
  if (person.prn || person.admissionYear || person.currentYear) {
    return normalizeStudentToIDCard(person);
  }
  if (person.designation || person.empId) {
    return normalizeFacultyToIDCard(person);
  }
  return normalizeStaffToIDCard(person);
};
