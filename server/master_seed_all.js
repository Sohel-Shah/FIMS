const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { execSync } = require("child_process");

const prisma = new PrismaClient();
const DEPARTMENT = "Mechanical Engineering";
const ACADEMIC_YEAR = "2026-27";

// ---------------------------------------------------------
// 1. IMPORT ALL 68 FACULTY FROM CSV + MAP PHOTOS
// ---------------------------------------------------------
async function importFacultyFromCSV() {
  console.log("\n--- 1. Importing Faculty from CSV ---");
  const csvPath = path.join(__dirname, "CONFIDENTIAL_faculty_credentials.csv");
  const content = fs.readFileSync(csvPath, "utf8");
  const lines = content.split(/\r?\n/).filter(l => l.trim().length > 0);
  
  // empId -> photo mapping
  const photoMap = {
    "APB": "/uploads/A_P_B_Photo_917308.jpg",
    "DKM": "/uploads/D_K_Photo_697458.png",
    "DKM2": "/uploads/D_K_Photo_697458.png",
    "MJS": "/uploads/M_J_S_Photo_670156.png",
    "MPK": "/uploads/M_P_K_Photo_647001.jfif",
    "MRN": "/uploads/M_R_N_Photo_931147.jfif",
    "NKC": "/uploads/N_K_C_Photo_246090.png",
    "PHS": "/uploads/P_H_S_Photo_261301.png",
    "PSS": "/uploads/P_S_S_Photo_078484.png",
    "SSB": "/uploads/S_S_B_Photo_828766.jpg",
    "SSM": "/uploads/S_S_M_Photo_101784.jpeg",
    "SSM2": "/uploads/S_S_M_Photo_710984.jpg",
    "SOM": "/uploads/S_S_O_Photo_744593.jpg",
    "SSP": "/uploads/S_S_P_Photo_869578.jpg",
    "UVP": "/uploads/U_V_P_Photo_213001.jpg",
    "VKH": "/uploads/V_K_H_Photo_318355.jpg"
  };

  let count = 0;
  for (let i = 1; i < lines.length; i++) {
    const row = lines[i];
    const match = row.match(/^"([^"]*)","([^"]*)","([^"]*)","([^"]*)","([^"]*)"$/);
    if (!match) continue;
    const [, empId, fullName, email, plainPassword, note] = match;

    const parts = fullName.trim().split(/\s+/);
    const firstName = parts[0] || "Faculty";
    const lastName = parts.slice(1).join(" ") || "Member";

    const hashedPassword = await bcrypt.hash(plainPassword, 10);
    const photoUrl = photoMap[empId] || null;

    await prisma.$transaction(async (tx) => {
      // Find existing user by email
      let user = await tx.user.findUnique({ where: { email } });
      if (!user) {
        user = await tx.user.create({
          data: {
            email,
            password: hashedPassword,
            role: "FACULTY"
          }
        });
      } else {
        await tx.user.update({
          where: { id: user.id },
          data: { password: hashedPassword, role: "FACULTY" }
        });
      }

      // Check if profile exists by empId or userId
      let profile = await tx.facultyProfile.findFirst({
        where: {
          OR: [
            { empId },
            { userId: user.id }
          ]
        }
      });

      if (profile) {
        await tx.facultyProfile.update({
          where: { id: profile.id },
          data: {
            userId: user.id,
            empId,
            firstName,
            lastName,
            photoUrl: photoUrl || profile.photoUrl,
            department: DEPARTMENT,
            status: "Active",
            currentlyAssociated: "Yes"
          }
        });
      } else {
        await tx.facultyProfile.create({
          data: {
            userId: user.id,
            empId,
            firstName,
            lastName,
            photoUrl,
            department: DEPARTMENT,
            designation: "Assistant Professor",
            dateOfJoining: new Date("2020-01-01"),
            status: "Active",
            natureOfAssociation: "Regular",
            currentlyAssociated: "Yes"
          }
        });
      }
    });
    count++;
  }
  console.log(`✅ Processed ${count} faculty from CSV.`);
}

// ---------------------------------------------------------
// 2. CREATE SYSTEM ACCOUNTS
// ---------------------------------------------------------
async function createSystemAccounts() {
  console.log("\n--- 2. Creating System Roles (Superadmin, Librarian, Infra) ---");
  
  // Superadmin
  const saHash = await bcrypt.hash("Super@123", 10);
  const saUser = await prisma.user.upsert({
    where: { email: "superadmin@coeptech.ac.in" },
    update: { role: "SUPERADMIN", password: saHash },
    create: { email: "superadmin@coeptech.ac.in", password: saHash, role: "SUPERADMIN" }
  });
  const saProf = await prisma.facultyProfile.findFirst({
    where: { OR: [{ empId: "SA-001" }, { userId: saUser.id }] }
  });
  if (saProf) {
    await prisma.facultyProfile.update({
      where: { id: saProf.id },
      data: { userId: saUser.id, empId: "SA-001", firstName: "Super", lastName: "Admin", designation: "System Administrator", department: "Administration" }
    });
  } else {
    await prisma.facultyProfile.create({
      data: { userId: saUser.id, empId: "SA-001", firstName: "Super", lastName: "Admin", designation: "System Administrator", department: "Administration", dateOfJoining: new Date() }
    });
  }

  // Librarian
  const libHash = await bcrypt.hash("Library@123", 10);
  const libUser = await prisma.user.upsert({
    where: { email: "librarian@coeptech.ac.in" },
    update: { role: "LIBRARIAN", password: libHash },
    create: { email: "librarian@coeptech.ac.in", password: libHash, role: "LIBRARIAN" }
  });
  const libProf = await prisma.facultyProfile.findFirst({
    where: { OR: [{ empId: "LIB-001" }, { userId: libUser.id }] }
  });
  if (libProf) {
    await prisma.facultyProfile.update({
      where: { id: libProf.id },
      data: { userId: libUser.id, empId: "LIB-001", firstName: "Library", lastName: "Staff", designation: "Librarian", department: "Library Services" }
    });
  } else {
    await prisma.facultyProfile.create({
      data: { userId: libUser.id, empId: "LIB-001", firstName: "Library", lastName: "Staff", designation: "Librarian", department: "Library Services", dateOfJoining: new Date() }
    });
  }

  // Infra Staff
  const infraHash = await bcrypt.hash("Infra@123", 10);
  const infraUser = await prisma.user.upsert({
    where: { email: "infra@coeptech.ac.in" },
    update: { role: "INFRA_STAFF", password: infraHash },
    create: { email: "infra@coeptech.ac.in", password: infraHash, role: "INFRA_STAFF" }
  });
  const infraProf = await prisma.facultyProfile.findFirst({
    where: { OR: [{ empId: "INFRA-001" }, { userId: infraUser.id }] }
  });
  if (infraProf) {
    await prisma.facultyProfile.update({
      where: { id: infraProf.id },
      data: { userId: infraUser.id, empId: "INFRA-001", firstName: "Estate & Infra", lastName: "Staff", designation: "Infrastructure Manager", department: "Estate Office" }
    });
  } else {
    await prisma.facultyProfile.create({
      data: { userId: infraUser.id, empId: "INFRA-001", firstName: "Estate & Infra", lastName: "Staff", designation: "Infrastructure Manager", department: "Estate Office", dateOfJoining: new Date() }
    });
  }

  console.log("✅ System accounts created/verified.");
}

// ---------------------------------------------------------
// 3. EXECUTE IMPORT SCRIPTS
// ---------------------------------------------------------
async function runSubScripts() {
  console.log("\n--- 3. Running Specific Module Import Scripts ---");
  const scripts = [
    "import_faculty_roles_2026.js",
    "seed_program_outcomes.js",
    "import_rai_courses_2026.js",
    "import_mech_timetable_courses.js",
    "import_btech_mech_students_2026.js",
    "import_ty_mech_students_2026.js",
    "import_sy_mech_students_2026.js",
    "import_rai_students_2026.js",
    "import_rai2_students_2026.js"
  ];

  for (const s of scripts) {
    console.log(`\n▶ Running ${s}...`);
    const scriptPath = path.join(__dirname, s);
    try {
      const out = execSync(`node "${scriptPath}"`, { cwd: __dirname, encoding: "utf8" });
      console.log(out.trim());
    } catch (err) {
      console.error(`❌ Error running ${s}:`, err.stdout || err.message);
    }
  }
}

async function main() {
  await importFacultyFromCSV();
  await createSystemAccounts();
  await runSubScripts();

  const finalCounts = {
    users: await prisma.user.count(),
    faculty: await prisma.facultyProfile.count(),
    students: await prisma.studentProfile.count(),
    courses: await prisma.course.count(),
    portfolios: await prisma.portfolio.count(),
    laboratories: await prisma.laboratory.count(),
    classAdvisors: await prisma.classAdvisor.count(),
    programOutcomes: await prisma.programOutcome.count(),
  };
  console.log("\n==========================================");
  console.log("DATABASE POPULATION COMPLETED SUCCESSFULLY");
  console.log("Final Database Counts:", finalCounts);
  console.log("==========================================\n");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
