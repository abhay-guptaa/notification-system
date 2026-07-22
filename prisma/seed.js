const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const user1 = await prisma.user.create({
    data: {
      name: 'Abhay Sharma',
      email: 'abhay@example.com',
      phone: '+919876543210',
      preferences: {
        create: { email: true, sms: true, push: true, inApp: true },
      },
    },
  });

  const user2 = await prisma.user.create({
    data: {
      name: 'Priya Patel',
      email: 'priya@example.com',
      phone: '+919876543211',
      preferences: {
        create: { email: true, sms: false, push: false, inApp: true },
      },
    },
  });

  console.log('Seeded users:', { user1: user1.id, user2: user2.id });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
