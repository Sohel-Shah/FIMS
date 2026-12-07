// server/src/controllers/programController.ts
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import prisma from "../lib/prisma";

// Initial seed list for department sub-branches & academic programs
export const DEFAULT_PROGRAMS = [
  // Mechanical Engineering Department (as specified in request)
  {
    department: "Mechanical Engineering",
    level: "UG",
    code: "BTECH-MECH",
    name: "BTech Mechanical Engineering",
    specialization: "General Mechanical & Design",
    degree: "BTech",
    intakeCapacity: 120,
    durationYears: 4,
    divisions: ["Div I", "Div II"],
    description: "Core Mechanical Engineering curriculum including Thermal, Dynamics, Design and Manufacturing"
  },
  {
    department: "Mechanical Engineering",
    level: "UG",
    code: "BTECH-RAI",
    name: "BTech Robotics & AI (R&AI)",
    specialization: "Robotics, Automation & AI",
    degree: "BTech",
    intakeCapacity: 60,
    durationYears: 4,
    divisions: ["Div I"],
    description: "Interdisciplinary program focusing on industrial robotics, autonomous systems, mechatronics and machine intelligence"
  },
  {
    department: "Mechanical Engineering",
    level: "PG",
    code: "MTECH-DES",
    name: "MTech - Design Engineering",
    specialization: "Machine Design & FEA",
    degree: "MTech",
    intakeCapacity: 25,
    durationYears: 2,
    divisions: ["Div I"],
    description: "Advanced stress analysis, finite element methods, fracture mechanics and computer-aided engineering"
  },
  {
    department: "Mechanical Engineering",
    level: "PG",
    code: "MTECH-THM",
    name: "MTech - Thermal Engineering",
    specialization: "Thermodynamics & CFD",
    degree: "MTech",
    intakeCapacity: 25,
    durationYears: 2,
    divisions: ["Div I"],
    description: "Computational fluid dynamics, advanced heat transfer, refrigeration systems and renewable energy"
  },
  {
    department: "Mechanical Engineering",
    level: "PG",
    code: "MTECH-AUTO",
    name: "MTech - Automotive Engineering",
    specialization: "Automotive Systems & EV Technology",
    degree: "MTech",
    intakeCapacity: 25,
    durationYears: 2,
    divisions: ["Div I"],
    description: "Vehicle dynamics, electric vehicle architecture, battery management systems and autonomous driving"
  },
  {
    department: "Mechanical Engineering",
    level: "PhD",
    code: "PHD-MECH",
    name: "PhD in Mechanical Engineering",
    specialization: "Advanced Research",
    degree: "PhD",
    intakeCapacity: 15,
    durationYears: 3,
    divisions: ["Div I"],
    description: "Doctoral research program in mechanical sciences, materials, robotics and energy systems"
  },

  // Computer Engineering Department
  {
    department: "Computer Engineering",
    level: "UG",
    code: "BTECH-COMP",
    name: "BTech Computer Engineering",
    specialization: "Software Systems & Cloud",
    degree: "BTech",
    intakeCapacity: 120,
    durationYears: 4,
    divisions: ["Div I", "Div II"],
    description: "Algorithms, distributed systems, web architectures, databases and software engineering"
  },
  {
    department: "Computer Engineering",
    level: "UG",
    code: "BTECH-AIDS",
    name: "BTech Artificial Intelligence & Data Science",
    specialization: "Machine Learning & Big Data",
    degree: "BTech",
    intakeCapacity: 60,
    durationYears: 4,
    divisions: ["Div I"],
    description: "Deep learning, statistical modeling, neural networks, natural language processing and computer vision"
  },
  {
    department: "Computer Engineering",
    level: "PG",
    code: "MTECH-COMP",
    name: "MTech - Computer Engineering",
    specialization: "High Performance Computing",
    degree: "MTech",
    intakeCapacity: 25,
    durationYears: 2,
    divisions: ["Div I"],
    description: "Parallel computing, cloud native architectures, advanced algorithms and machine intelligence"
  },
  {
    department: "Computer Engineering",
    level: "PG",
    code: "MTECH-IS",
    name: "MTech - Information Security",
    specialization: "Cybersecurity & Cryptography",
    degree: "MTech",
    intakeCapacity: 25,
    durationYears: 2,
    divisions: ["Div I"],
    description: "Network defense, digital forensics, ethical hacking, blockchain and zero trust architectures"
  },
  {
    department: "Computer Engineering",
    level: "PhD",
    code: "PHD-COMP",
    name: "PhD in Computer Engineering",
    specialization: "Computer Science & AI",
    degree: "PhD",
    intakeCapacity: 15,
    durationYears: 3,
    divisions: ["Div I"],
    description: "Doctoral research in algorithms, AI, quantum computing and cybersecurity"
  },

  // Civil Engineering Department
  {
    department: "Civil Engineering",
    level: "UG",
    code: "BTECH-CIVIL",
    name: "BTech Civil Engineering",
    specialization: "Structures & Infrastructure",
    degree: "BTech",
    intakeCapacity: 90,
    durationYears: 4,
    divisions: ["Div I", "Div II"],
    description: "Structural design, geotechnics, environmental engineering, surveying and transportation"
  },
  {
    department: "Civil Engineering",
    level: "PG",
    code: "MTECH-STR",
    name: "MTech - Structural Engineering",
    specialization: "Earthquake & Tall Structures",
    degree: "MTech",
    intakeCapacity: 25,
    durationYears: 2,
    divisions: ["Div I"],
    description: "Seismic analysis, prestressed concrete, bridge engineering and dynamic structural modeling"
  },
  {
    department: "Civil Engineering",
    level: "PG",
    code: "MTECH-CM",
    name: "MTech - Construction Management",
    specialization: "Project Infrastructure & BIM",
    degree: "MTech",
    intakeCapacity: 25,
    durationYears: 2,
    divisions: ["Div I"],
    description: "Building Information Modeling (BIM), contract management, cost estimation and infrastructure financing"
  },

  // Electrical Engineering Department
  {
    department: "Electrical Engineering",
    level: "UG",
    code: "BTECH-ELEC",
    name: "BTech Electrical Engineering",
    specialization: "Power & Smart Grid",
    degree: "BTech",
    intakeCapacity: 90,
    durationYears: 4,
    divisions: ["Div I", "Div II"],
    description: "Power systems, electrical machines, smart grids, control engineering and power electronics"
  },
  {
    department: "Electrical Engineering",
    level: "PG",
    code: "MTECH-PS",
    name: "MTech - Power Systems",
    specialization: "Smart Grids & Renewable Integration",
    degree: "MTech",
    intakeCapacity: 25,
    durationYears: 2,
    divisions: ["Div I"],
    description: "High voltage engineering, grid resilience, microgrids, battery storage and renewable integration"
  },

  // Electronics & Telecommunication Department
  {
    department: "Electronics and Telecommunication",
    level: "UG",
    code: "BTECH-ENTC",
    name: "BTech Electronics & Telecommunication",
    specialization: "Embedded Systems & Wireless Comms",
    degree: "BTech",
    intakeCapacity: 90,
    durationYears: 4,
    divisions: ["Div I", "Div II"],
    description: "Signal processing, wireless 5G/6G, microcontrollers, embedded IoT and RF engineering"
  },
  {
    department: "Electronics and Telecommunication",
    level: "PG",
    code: "MTECH-VLSI",
    name: "MTech - VLSI & Embedded Systems",
    specialization: "ASIC, FPGA & SoC Design",
    degree: "MTech",
    intakeCapacity: 25,
    durationYears: 2,
    divisions: ["Div I"],
    description: "CMOS design, hardware description languages, System-on-Chip verification and real-time OS"
  }
];

// Helper to parse divisions input (array, comma-separated string, or number of divisions)
export const parseDivisionsInput = (input: any): string[] => {
  if (!input) return [];
  if (Array.isArray(input)) {
    return Array.from(new Set(input.map((d: any) => String(d).trim()).filter(Boolean)));
  }
  if (typeof input === "string") {
    const trimmed = input.trim();
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return Array.from(new Set(parsed.map((d: any) => String(d).trim()).filter(Boolean)));
        }
      } catch (e) {
        // ignore and fallback
      }
    }
    return Array.from(new Set(trimmed.split(",").map(d => d.trim()).filter(Boolean)));
  }
  if (typeof input === "number" && input > 0) {
    const list: string[] = [];
    for (let i = 1; i <= input; i++) {
      list.push(`Div ${i}`);
    }
    return list;
  }
  return [];
};

// Seed default programs if empty
const seedDefaultProgramsIfEmpty = async () => {
  const count = await (prisma as any).departmentProgram.count();
  if (count > 0) return;

  for (const p of DEFAULT_PROGRAMS) {
    await (prisma as any).departmentProgram.create({
      data: {
        department: p.department,
        level: p.level,
        code: p.code,
        name: p.name,
        specialization: p.specialization,
        degree: p.degree,
        intakeCapacity: p.intakeCapacity,
        durationYears: p.durationYears,
        divisions: p.divisions || [],
        status: "Active",
        description: p.description
      }
    });
  }
};

// --- 1. Get All Programs / Sub-Branches ---
export const getAllPrograms = async (req: AuthRequest, res: Response) => {
  try {
    await seedDefaultProgramsIfEmpty();

    const { department, level, status, search } = req.query;

    const andConditions: any[] = [];

    if (department && department !== "All" && department !== "ALL" && department !== "All Departments") {
      const deptStr = String(department).trim();
      andConditions.push({
        OR: [
          { department: { equals: deptStr, mode: "insensitive" } },
          { department: { contains: deptStr, mode: "insensitive" } }
        ]
      });
    }

    if (level && level !== "All" && level !== "ALL" && level !== "All Levels") {
      const lvlStr = String(level).trim();
      andConditions.push({
        OR: [
          { level: { equals: lvlStr, mode: "insensitive" } },
          { level: { equals: lvlStr.toUpperCase() } },
          { level: { equals: lvlStr === "PHD" ? "PhD" : lvlStr } }
        ]
      });
    }

    if (status && status !== "All" && status !== "ALL") {
      andConditions.push({
        status: { equals: String(status), mode: "insensitive" }
      });
    }

    if (search) {
      const q = String(search).trim();
      andConditions.push({
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { code: { contains: q, mode: "insensitive" } },
          { department: { contains: q, mode: "insensitive" } },
          { specialization: { contains: q, mode: "insensitive" } },
          { degree: { contains: q, mode: "insensitive" } }
        ]
      });
    }

    const where: any = andConditions.length > 0 ? { AND: andConditions } : {};

    const programs = await (prisma as any).departmentProgram.findMany({
      where,
      orderBy: [
        { department: "asc" },
        { level: "asc" },
        { name: "asc" }
      ]
    });

    // Grouping by department and level
    const byDepartment: Record<string, any> = {};
    programs.forEach((p: any) => {
      if (!byDepartment[p.department]) {
        byDepartment[p.department] = {
          department: p.department,
          totalPrograms: 0,
          totalIntake: 0,
          levels: { UG: [], PG: [], PhD: [], Diploma: [] }
        };
      }
      byDepartment[p.department].totalPrograms++;
      byDepartment[p.department].totalIntake += (p.intakeCapacity || 0);
      const lvlKey = (p.level || '').toUpperCase() === 'PHD' ? 'PhD' : p.level;
      if (byDepartment[p.department].levels[lvlKey]) {
        byDepartment[p.department].levels[lvlKey].push(p);
      } else {
        byDepartment[p.department].levels[lvlKey] = [p];
      }
    });

    const totalPrograms = programs.length;
    const totalUG = programs.filter((p: any) => (p.level || '').toUpperCase() === "UG").length;
    const totalPG = programs.filter((p: any) => (p.level || '').toUpperCase() === "PG").length;
    const totalPhD = programs.filter((p: any) => (p.level || '').toUpperCase() === "PHD").length;
    const totalIntake = programs.reduce((acc: number, p: any) => acc + (p.intakeCapacity || 0), 0);

    res.json({
      success: true,
      data: programs,
      programs,
      byDepartment: Object.values(byDepartment),
      stats: {
        totalPrograms,
        totalUG,
        totalPG,
        totalPhD,
        totalIntake
      }
    });
  } catch (error) {
    console.error("Error fetching department programs from DB, falling back to default catalogue:", error);
    const { department, level, status, search } = req.query;

    let filtered = [...DEFAULT_PROGRAMS];
    if (department && department !== "All" && department !== "ALL" && department !== "All Departments") {
      const deptStr = String(department).toLowerCase().trim();
      filtered = filtered.filter(p => {
        const d = (p.department || '').toLowerCase().trim();
        return d === deptStr || d.includes(deptStr) || deptStr.includes(d);
      });
    }
    if (level && level !== "All" && level !== "ALL" && level !== "All Levels") {
      const lvlStr = String(level).toUpperCase().trim();
      filtered = filtered.filter(p => (p.level || '').toUpperCase().trim() === lvlStr);
    }
    if (search) {
      const q = String(search).toLowerCase().trim();
      filtered = filtered.filter(p =>
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.code && p.code.toLowerCase().includes(q)) ||
        (p.specialization && p.specialization.toLowerCase().includes(q))
      );
    }

    const byDepartment: Record<string, any> = {};
    filtered.forEach((p: any) => {
      if (!byDepartment[p.department]) {
        byDepartment[p.department] = {
          department: p.department,
          totalPrograms: 0,
          totalIntake: 0,
          levels: { UG: [], PG: [], PhD: [], Diploma: [] }
        };
      }
      byDepartment[p.department].totalPrograms++;
      byDepartment[p.department].totalIntake += (p.intakeCapacity || 0);
      const lvlKey = (p.level || '').toUpperCase() === 'PHD' ? 'PhD' : p.level;
      if (byDepartment[p.department].levels[lvlKey]) {
        byDepartment[p.department].levels[lvlKey].push(p);
      } else {
        byDepartment[p.department].levels[lvlKey] = [p];
      }
    });

    res.json({
      success: true,
      data: filtered,
      programs: filtered,
      byDepartment: Object.values(byDepartment),
      stats: {
        totalPrograms: filtered.length,
        totalUG: filtered.filter((p: any) => (p.level || '').toUpperCase() === "UG").length,
        totalPG: filtered.filter((p: any) => (p.level || '').toUpperCase() === "PG").length,
        totalPhD: filtered.filter((p: any) => (p.level || '').toUpperCase() === "PHD").length,
        totalIntake: filtered.reduce((acc: number, p: any) => acc + (p.intakeCapacity || 0), 0)
      }
    });
  }
};

// --- 2. Create Program / Sub-Branch ---
export const createProgram = async (req: AuthRequest, res: Response) => {
  try {
    const {
      department,
      level,
      code,
      name,
      specialization,
      degree,
      intakeCapacity,
      durationYears,
      divisions,
      status,
      description
    } = req.body;

    if (!department || !level || !code || !name) {
      return res.status(400).json({ message: "Department, level, code, and name are required" });
    }

    const cleanCode = String(code).trim().toUpperCase();

    // Check unique code
    const existing = await (prisma as any).departmentProgram.findUnique({
      where: { code: cleanCode }
    });

    if (existing) {
      return res.status(400).json({ message: `A program with code "${cleanCode}" already exists` });
    }

    const program = await (prisma as any).departmentProgram.create({
      data: {
        department,
        level,
        code: cleanCode,
        name,
        specialization: specialization || null,
        degree: degree || (level === "PG" ? "MTech" : level === "PhD" ? "PhD" : "BTech"),
        intakeCapacity: parseInt(intakeCapacity) || 60,
        durationYears: parseInt(durationYears) || (level === "PG" ? 2 : level === "PhD" ? 3 : 4),
        divisions: parseDivisionsInput(divisions),
        status: status || "Active",
        description: description || null
      }
    });

    res.status(201).json({ message: "Program created successfully", program });
  } catch (error) {
    console.error("Error creating program:", error);
    res.status(500).json({ message: "Error creating program" });
  }
};

// --- 3. Update Program / Sub-Branch ---
export const updateProgram = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const {
      department,
      level,
      code,
      name,
      specialization,
      degree,
      intakeCapacity,
      durationYears,
      divisions,
      status,
      description
    } = req.body;

    const existing = await (prisma as any).departmentProgram.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: "Program not found" });
    }

    if (code && code !== existing.code) {
      const cleanCode = String(code).trim().toUpperCase();
      const duplicate = await (prisma as any).departmentProgram.findUnique({ where: { code: cleanCode } });
      if (duplicate) {
        return res.status(400).json({ message: `A program with code "${cleanCode}" already exists` });
      }
    }

    const updated = await (prisma as any).departmentProgram.update({
      where: { id },
      data: {
        ...(department && { department }),
        ...(level && { level }),
        ...(code && { code: String(code).trim().toUpperCase() }),
        ...(name && { name }),
        ...(specialization !== undefined && { specialization }),
        ...(degree && { degree }),
        ...(intakeCapacity !== undefined && { intakeCapacity: parseInt(intakeCapacity) }),
        ...(durationYears !== undefined && { durationYears: parseInt(durationYears) }),
        ...(divisions !== undefined && { divisions: parseDivisionsInput(divisions) }),
        ...(status && { status }),
        ...(description !== undefined && { description })
      }
    });

    res.json({ message: "Program updated successfully", program: updated });
  } catch (error) {
    console.error("Error updating program:", error);
    res.status(500).json({ message: "Error updating program" });
  }
};

// --- 4. Delete Program / Sub-Branch ---
export const deleteProgram = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const existing = await (prisma as any).departmentProgram.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: "Program not found" });
    }

    await (prisma as any).departmentProgram.delete({ where: { id } });
    res.json({ message: `Program "${existing.name}" deleted successfully` });
  } catch (error) {
    console.error("Error deleting program:", error);
    res.status(500).json({ message: "Error deleting program" });
  }
};

// --- 5. Toggle Program Status (Enable / Disable) ---
export const toggleProgramStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const existing = await (prisma as any).departmentProgram.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: "Program not found" });
    }

    const newStatus = existing.status === "Active" ? "Disabled" : "Active";
    const updated = await (prisma as any).departmentProgram.update({
      where: { id },
      data: { status: newStatus }
    });

    res.json({ message: `Program "${existing.name}" is now ${newStatus}`, program: updated });
  } catch (error) {
    console.error("Error toggling program status:", error);
    res.status(500).json({ message: "Error toggling status" });
  }
};
