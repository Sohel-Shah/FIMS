const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
    const email = "librarian@coeptech.ac.in";
    const password = "Library@123";

    console.log(`Creating Librarian...`);
    console.log(`Email: ${email}`);

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.$transaction(async (tx) => {
        const user = await tx.user.upsert({
            where: { email },
            update: { role: 'LIBRARIAN', password: hashedPassword },
            create: {
                email,
                password: hashedPassword,
                role: 'LIBRARIAN'
            }
        });

        console.log(`User ID: ${user.id}`);

        await tx.facultyProfile.upsert({
            where: { userId: user.id },
            update: {
                firstName: "Library",
                lastName: "Staff",
                designation: "Librarian",
                department: "Library Services"
            },
            create: {
                userId: user.id,
                empId: "LIB-001",
                firstName: "Library",
                lastName: "Staff",
                designation: "Librarian",
                department: "Library Services",
                dateOfJoining: new Date()
            }
        });
    });

    console.log("Librarian Created Successfully");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
