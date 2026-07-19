"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateProfileReport = exports.generateDepartmentReport = void 0;
const client_1 = require("@prisma/client");
const pdfmake_1 = __importDefault(require("pdfmake"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const prisma = new client_1.PrismaClient();
const fonts = {
    Roboto: {
        normal: 'Helvetica',
        bold: 'Helvetica-Bold',
        italics: 'Helvetica-Oblique',
        bolditalics: 'Helvetica-BoldOblique'
    }
};
const printer = new pdfmake_1.default(fonts);
// Helper: Format Date
const formatDate = (date, isDateLeft = false) => {
    if (!date) {
        if (isDateLeft)
            return 'NA';
        return '-';
    }
    return new Date(date).toLocaleDateString('en-GB');
};
// ==================================================================
// 1. DEPARTMENT REPORT (NBA TABLE 5A - LANDSCAPE)
// ==================================================================
const generateDepartmentReport = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { department } = req.query;
        if (!department)
            return res.status(400).send("Department is required");
        const profiles = yield prisma.facultyProfile.findMany({
            where: { department: String(department) },
            include: { qualifications: true }
        });
        // Helper: Highest Degree Logic
        const getHighestDegree = (quals) => {
            if (!quals || quals.length === 0)
                return { degree: '-', uni: '-', spec: '-' };
            const phd = quals.find(q => q.degree.toLowerCase().includes('ph') || q.degree.toLowerCase().includes('doc'));
            if (phd)
                return { degree: phd.degree, uni: phd.university, spec: phd.specialization };
            const master = quals.find(q => q.degree.toLowerCase().startsWith('m') || q.degree.toLowerCase().includes('master'));
            if (master)
                return { degree: master.degree, uni: master.university, spec: master.specialization };
            const sorted = quals.sort((a, b) => b.yearOfPassing - a.yearOfPassing);
            const latest = sorted[0];
            return { degree: latest.degree, uni: latest.university, spec: latest.specialization };
        };
        const calculateExperience = (doj) => {
            if (!doj)
                return '-';
            const diff = Date.now() - new Date(doj).getTime();
            const years = diff / (1000 * 60 * 60 * 24 * 365.25);
            return Math.floor(years).toString();
        };
        const tableBody = [
            [
                { text: 'S.N.', style: 'th' },
                { text: 'Name of Faculty', style: 'th' },
                { text: 'PAN No.', style: 'th' },
                { text: 'APAAR ID', style: 'th' },
                { text: 'Highest Degree', style: 'th' },
                { text: 'University', style: 'th' },
                { text: 'Specialization', style: 'th' },
                { text: 'Joining Date', style: 'th' },
                { text: 'Exp (Yrs)', style: 'th' },
                { text: 'Desig. at Joining', style: 'th' },
                { text: 'Present Desig.', style: 'th' },
                { text: 'Date Promoted', style: 'th' },
                { text: 'Assoc. Type', style: 'th' },
                { text: 'Contract Type', style: 'th' },
                { text: 'Associated?', style: 'th' },
                { text: 'Date Left', style: 'th' }
            ]
        ];
        profiles.forEach((prof, index) => {
            const degreeInfo = getHighestDegree(prof.qualifications);
            const contractDisplay = (prof.contractType && prof.contractType.trim() !== '') ? prof.contractType : '-';
            tableBody.push([
                { text: (index + 1).toString(), style: 'td' },
                { text: `${prof.firstName} ${prof.lastName}`, style: 'td' },
                { text: prof.panNo || '-', style: 'td' },
                { text: prof.apaarId || '-', style: 'td' },
                { text: degreeInfo.degree, style: 'td' },
                { text: degreeInfo.uni, style: 'td' },
                { text: degreeInfo.spec, style: 'td' },
                { text: formatDate(prof.dateOfJoining), style: 'td' },
                { text: calculateExperience(prof.dateOfJoining), style: 'td' },
                { text: prof.designationAtJoining || '-', style: 'td' },
                { text: prof.designation, style: 'td' },
                { text: formatDate(prof.dateDesignatedAsProfessor), style: 'td' },
                { text: prof.natureOfAssociation, style: 'td' },
                { text: contractDisplay, style: 'td' },
                { text: prof.currentlyAssociated || 'Yes', style: 'td' },
                { text: formatDate(prof.dateOfLeaving, true), style: 'td' }
            ]);
        });
        const docDefinition = {
            pageOrientation: 'landscape',
            pageSize: 'A3',
            content: [
                { text: `Criterion 5: Faculty Information (Table 5A) - ${department}`, style: 'header', alignment: 'center', margin: [0, 0, 0, 10] },
                {
                    table: {
                        headerRows: 1,
                        widths: ['auto', 'auto', 'auto', 'auto', 'auto', '*', '*', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto'],
                        body: tableBody
                    },
                    layout: { fillColor: function (rowIndex) { return (rowIndex === 0) ? '#CCCCCC' : null; } }
                }
            ],
            styles: {
                header: { fontSize: 16, bold: true },
                th: { bold: true, fontSize: 9, alignment: 'center' },
                td: { fontSize: 9, alignment: 'center' }
            },
            defaultStyle: { font: 'Roboto' }
        };
        const pdfDoc = printer.createPdfKitDocument(docDefinition);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=${department}_Table5A.pdf`);
        pdfDoc.pipe(res);
        pdfDoc.end();
    }
    catch (error) {
        console.error(error);
        res.status(500).send("Error generating report");
    }
});
exports.generateDepartmentReport = generateDepartmentReport;
// ==================================================================
// 2. INDIVIDUAL PROFILE REPORT (PORTRAIT)
// ==================================================================
const generateProfileReport = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const userId = req.user.userId;
        // Fetch Profile with ALL relationships (Including Patents)
        const profile = yield prisma.facultyProfile.findUnique({
            where: { userId },
            include: {
                user: true,
                qualifications: true,
                experiences: true,
                publications: true,
                projects: true,
                patents: true, // <--- ADDED: Fetch patents
                events: true,
                thesis: true,
                memberships: true,
                awards: true
            }
        });
        if (!profile)
            return res.status(404).send("Profile not found");
        // Image Logic
        let userImage = null;
        let photoPath = profile.photoUrl ? path_1.default.join(process.cwd(), profile.photoUrl) : null;
        if (photoPath && fs_1.default.existsSync(photoPath)) {
            userImage = {
                image: photoPath,
                width: 100,
                height: 100,
                margin: [0, 0, 20, 0]
            };
        }
        else {
            userImage = { text: 'No Photo', width: 100, alignment: 'center', margin: [0, 20] };
        }
        const docDefinition = {
            content: [
                { text: 'FACULTY PROFILE REPORT', style: 'header', alignment: 'center' },
                { text: 'Generated via Faculty Management System', style: 'subheader', alignment: 'center', margin: [0, 0, 0, 20] },
                // Section 1: Personal Info
                { text: '1. Personal Information', style: 'sectionHeader' },
                {
                    columns: [
                        { width: 'auto', stack: [userImage] },
                        {
                            width: '*',
                            text: [
                                { text: `Name: ${profile.firstName} ${profile.lastName}\n`, bold: true, fontSize: 12 },
                                { text: `Designation: ${profile.designation}\n` },
                                { text: `Department: ${profile.department}\n` },
                                { text: `Emp ID: ${profile.empId}\n` },
                                { text: `Email: ${profile.user.email || 'N/A'}\n` },
                                { text: `Phone: ${profile.contactNo || 'N/A'}\n` },
                                { text: `PAN: ${profile.panNo || 'N/A'}\n` },
                                { text: `Association: ${profile.natureOfAssociation}\n` },
                                { text: `Joined: ${formatDate(profile.dateOfJoining)}\n` }
                            ],
                            margin: [20, 0, 0, 0]
                        }
                    ]
                },
                { canvas: [{ type: 'line', x1: 0, y1: 5, x2: 515, y2: 5, lineWidth: 1 }] },
                // Section 2: Qualifications
                { text: '2. Educational Qualifications', style: 'sectionHeader', margin: [0, 20, 0, 5] },
                {
                    table: {
                        headerRows: 1,
                        widths: ['*', '*', '*', 'auto'],
                        body: [
                            [{ text: 'Degree', style: 'tableHeader' }, { text: 'Specialization', style: 'tableHeader' }, { text: 'University', style: 'tableHeader' }, { text: 'Year', style: 'tableHeader' }],
                            ...profile.qualifications.map(q => [q.degree, q.specialization, q.university, q.yearOfPassing])
                        ]
                    }
                },
                // Section 3: Publications (FIXED: Using new schema names)
                { text: `3. Publications (${profile.publications.length})`, style: 'sectionHeader', margin: [0, 20, 0, 5] },
                {
                    table: {
                        headerRows: 1,
                        widths: ['*', 'auto', 'auto', 'auto'],
                        body: [
                            [{ text: 'Title', style: 'tableHeader' }, { text: 'Journal/Conf', style: 'tableHeader' }, { text: 'Type', style: 'tableHeader' }, { text: 'Year', style: 'tableHeader' }],
                            // FIXED MAPPING HERE:
                            ...profile.publications.map(p => [
                                p.title,
                                p.publicationName || '-',
                                p.publicationType,
                                new Date(p.dateOfPublication).getFullYear()
                            ])
                        ]
                    }
                },
                // Section 4: Patents (NEW ADDITION)
                { text: `4. Patents (${profile.patents.length})`, style: 'sectionHeader', margin: [0, 20, 0, 5] },
                {
                    table: {
                        headerRows: 1,
                        widths: ['*', 'auto', 'auto', 'auto'],
                        body: [
                            [{ text: 'Patent Title', style: 'tableHeader' }, { text: 'Type', style: 'tableHeader' }, { text: 'Status', style: 'tableHeader' }, { text: 'Year', style: 'tableHeader' }],
                            ...profile.patents.map(p => [
                                p.patentTitle,
                                p.patentType,
                                p.currentStatus,
                                p.academicYear
                            ])
                        ]
                    }
                },
                // Section 5: Funded Projects
                { text: `5. Funded Projects`, style: 'sectionHeader', margin: [0, 20, 0, 5] },
                {
                    table: {
                        headerRows: 1,
                        widths: ['*', 'auto', 'auto', 'auto'],
                        body: [
                            [{ text: 'Project Title', style: 'tableHeader' }, { text: 'Agency', style: 'tableHeader' }, { text: 'Amount', style: 'tableHeader' }, { text: 'Status', style: 'tableHeader' }],
                            ...profile.projects.map(p => [
                                p.projectTitle,
                                p.fundingAgency,
                                `Rs. ${p.amount}`,
                                p.status || '-'
                            ])
                        ]
                    }
                },
                // Section 6: Experience
                { text: `6. Experience`, style: 'sectionHeader', margin: [0, 20, 0, 5] },
                {
                    table: {
                        headerRows: 1,
                        widths: ['*', '*', 'auto', 'auto'],
                        body: [
                            [{ text: 'Organization', style: 'tableHeader' }, { text: 'Designation', style: 'tableHeader' }, { text: 'Type', style: 'tableHeader' }, { text: 'Duration', style: 'tableHeader' }],
                            ...profile.experiences.map(e => [
                                e.organization,
                                e.designation,
                                e.type,
                                `${formatDate(e.startDate)} - ${e.endDate ? formatDate(e.endDate) : 'Present'}`
                            ])
                        ]
                    }
                },
                // Section 7: Memberships
                { text: '7. Professional Memberships', style: 'sectionHeader', margin: [0, 20, 0, 5] },
                {
                    table: {
                        headerRows: 1,
                        widths: ['*', 'auto', 'auto', 'auto'],
                        body: [
                            [{ text: 'Society', style: 'tableHeader' }, { text: 'Type', style: 'tableHeader' }, { text: 'Grade', style: 'tableHeader' }, { text: 'ID', style: 'tableHeader' }],
                            ...(((_a = profile.memberships) === null || _a === void 0 ? void 0 : _a.map(m => [m.societyName, m.type, m.grade, m.membershipId || '-'])) || [])
                        ]
                    }
                },
                // Section 8: Awards
                { text: '8. Awards & Recognition', style: 'sectionHeader', margin: [0, 20, 0, 5] },
                {
                    table: {
                        headerRows: 1,
                        widths: ['*', '*', 'auto'],
                        body: [
                            [{ text: 'Award Title', style: 'tableHeader' }, { text: 'Agency', style: 'tableHeader' }, { text: 'Year', style: 'tableHeader' }],
                            ...(((_b = profile.awards) === null || _b === void 0 ? void 0 : _b.map(a => [a.title, a.agency, a.year])) || [])
                        ]
                    }
                },
            ],
            styles: {
                header: { fontSize: 18, bold: true },
                subheader: { fontSize: 10, italics: true },
                sectionHeader: { fontSize: 14, bold: true, margin: [0, 10, 0, 5] },
                tableHeader: { bold: true, fontSize: 11, color: 'black', fillColor: '#eeeeee' }
            },
            defaultStyle: { font: 'Roboto' }
        };
        const pdfDoc = printer.createPdfKitDocument(docDefinition);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=Faculty_Profile.pdf');
        pdfDoc.pipe(res);
        pdfDoc.end();
    }
    catch (error) {
        console.error(error);
        res.status(500).send("Error generating report");
    }
});
exports.generateProfileReport = generateProfileReport;
