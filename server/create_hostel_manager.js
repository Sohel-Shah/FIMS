const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
    const email = "hostelmanager@coeptech.ac.in";
    const password = "Hostel@123";

    console.log(`Creating Hostel Manager...`);
    console.log(`Email: ${email}`);

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.$transaction(async (tx) => {
        const user = await tx.user.upsert({
            where: { email },
            update: { role: 'HOSTEL_MANAGER', password: hashedPassword },
            create: {
                email,
                password: hashedPassword,
                role: 'HOSTEL_MANAGER'
            }
        });

        console.log(`User ID: ${user.id}`);

        await tx.facultyProfile.upsert({
            where: { userId: user.id },
            update: {
                firstName: "Hostel",
                lastName: "Manager",
                designation: "Chief Warden / Hostel Manager",
                department: "Hostel Administration"
            },
            create: {
                userId: user.id,
                empId: "HST-001",
                firstName: "Hostel",
                lastName: "Manager",
                designation: "Chief Warden / Hostel Manager",
                department: "Hostel Administration",
                dateOfJoining: new Date()
            }
        });
    });

    console.log("Successfully created/updated Hostel Manager account.");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
