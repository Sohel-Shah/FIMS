const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs"); // Changed to bcryptjs as it is in package.json

const prisma = new PrismaClient();

async function main() {
    const email = "superadmin@coeptech.ac.in";
    const password = "Super@123";

    console.log(`Creating Superadmin...`);
    console.log(`Email: ${email}`);

    const hashedPassword = await bcrypt.hash(password, 10);

    // Use transaction to ensure user and profile exist
    await prisma.$transaction(async (tx) => {
        // 1. Create or Update User
        const user = await tx.user.upsert({
            where: { email },
            update: { role: 'SUPERADMIN', password: hashedPassword },
            create: {
                email,
                password: hashedPassword,
                role: 'SUPERADMIN'
            }
        });

        console.log(`User ID: ${user.id}`);

        // 2. Create Profile if not exists
        await tx.facultyProfile.upsert({
            where: { userId: user.id },
            update: {
                firstName: "Super",
                lastName: "Admin",
                designation: "System Administrator",
                department: "Administration"
            },
            create: {
                userId: user.id,
                empId: "SA-001",
                firstName: "Super",
                lastName: "Admin",
                designation: "System Administrator",
                department: "Administration",
                dateOfJoining: new Date()
            }
        });
    });

    console.log("✅ Superadmin Created Successfully");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
