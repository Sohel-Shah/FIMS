const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
    const email = "infra@coeptech.ac.in";
    const password = "Infra@123";

    console.log(`Creating Infrastructure Staff...`);
    console.log(`Email: ${email}`);

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.$transaction(async (tx) => {
        const user = await tx.user.upsert({
            where: { email },
            update: { role: 'INFRA_STAFF', password: hashedPassword },
            create: {
                email,
                password: hashedPassword,
                role: 'INFRA_STAFF'
            }
        });

        console.log(`User ID: ${user.id}`);

        await tx.facultyProfile.upsert({
            where: { userId: user.id },
            update: {
                firstName: "Infrastructure",
                lastName: "Staff",
                designation: "Infrastructure Staff",
                department: "Infrastructure & Estate"
            },
            create: {
                userId: user.id,
                empId: "INFRA-001",
                firstName: "Infrastructure",
                lastName: "Staff",
                designation: "Infrastructure Staff",
                department: "Infrastructure & Estate",
                dateOfJoining: new Date()
            }
        });
    });

    console.log("Infrastructure Staff Created Successfully");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
