const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Clean existing records in dependency order
  await prisma.visitor.deleteMany();
  await prisma.notice.deleteMany();
  await prisma.complaint.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.tenant.deleteMany();
  await prisma.worker.deleteMany();
  await prisma.inventoryItem.deleteMany();
  await prisma.bed.deleteMany();
  await prisma.room.deleteMany();
  await prisma.floor.deleteMany();
  await prisma.user.deleteMany();
  await prisma.role.deleteMany();

  console.log('Cleaned existing records.');

  // 2. Roles
  const adminRole = await prisma.role.create({ data: { name: 'ADMIN' } });
  const managerRole = await prisma.role.create({ data: { name: 'MANAGER' } });
  const tenantRole = await prisma.role.create({ data: { name: 'TENANT' } });
  const workerRole = await prisma.role.create({ data: { name: 'WORKER' } });

  console.log('Roles seeded.');

  // Hash passwords
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('password123', salt);

  // 3. Users
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@staynest.com',
      password: hashedPassword,
      roleId: adminRole.id,
    },
  });

  const tenantUser = await prisma.user.create({
    data: {
      email: 'rahul.sharma@gmail.com',
      password: hashedPassword,
      roleId: tenantRole.id,
    },
  });

  const workerUser = await prisma.user.create({
    data: {
      email: 'vijay.pratap@staynest.com',
      password: hashedPassword,
      roleId: workerRole.id,
    },
  });

  console.log('User accounts seeded.');

  // 4. Floors & Rooms (5 Floors * 5 Rooms)
  const roomMap = {}; // mapping roomNumber -> Room details
  const bedMap = {};  // mapping roomNumber -> Beds array

  for (let f = 1; f <= 5; f++) {
    const floor = await prisma.floor.create({
      data: { floorNumber: f },
    });

    for (let r = 1; r <= 5; r++) {
      const roomNumber = `${f}0${r}`;
      let sharingType = 'Quad';
      let capacity = 4;
      let rent = 5000;

      if (r === 1) {
        sharingType = 'Single';
        capacity = 1;
        rent = 12000;
      } else if (r === 2) {
        sharingType = 'Double';
        capacity = 2;
        rent = 8000;
      } else if (r === 3) {
        sharingType = 'Triple';
        capacity = 3;
        rent = 6000;
      }

      const room = await prisma.room.create({
        data: {
          roomNumber,
          floorId: floor.id,
          sharingType,
          capacity,
          rent,
        },
      });
      roomMap[roomNumber] = room;

      // Seed Beds
      const beds = [];
      for (let b = 0; b < capacity; b++) {
        const bedLetter = String.fromCharCode(65 + b); // 'A', 'B', etc.
        const bed = await prisma.bed.create({
          data: {
            bedNumber: `Bed ${bedLetter}`,
            roomId: room.id,
            occupied: false,
          },
        });
        beds.push(bed);
      }
      bedMap[roomNumber] = beds;
    }
  }

  console.log('Floors, Rooms, and Beds seeded.');

  // 5. Worker
  const handyman = await prisma.worker.create({
    data: {
      name: 'Vijay Pratap',
      email: 'vijay.pratap@staynest.com',
      phone: '+91 99887 76655',
      userId: workerUser.id,
      rating: 4.9,
      completedJobs: 42,
      activeJobs: 1,
      avgCompletionTime: '1.8 hrs',
    },
  });

  console.log('Handyman worker seeded.');

  // 6. Tenant (Rahul Sharma in Room 305, Bed A)
  const room305 = roomMap['305'];
  const beds305 = bedMap['305'];
  const bedA = beds305.find(b => b.bedNumber === 'Bed A');

  // Mark bed A as occupied
  await prisma.bed.update({
    where: { id: bedA.id },
    data: { occupied: true },
  });

  const tenantRahul = await prisma.tenant.create({
    data: {
      name: 'Rahul Sharma',
      email: 'rahul.sharma@gmail.com',
      phone: '+91 98765 43210',
      checkInDate: '15 Jan 2025',
      userId: tenantUser.id,
      roomId: room305.id,
      bedId: bedA.id,
    },
  });

  console.log('Tenant check-in seeded.');

  // 7. Payments for Rahul
  await prisma.payment.createMany({
    data: [
      {
        tenantId: tenantRahul.id,
        amount: room305.rent,
        dueDate: '20 May 2025',
        status: 'Due',
      },
      {
        tenantId: tenantRahul.id,
        amount: room305.rent,
        dueDate: '20 Apr 2025',
        paidDate: '18 Apr 2025',
        status: 'Paid',
      },
    ],
  });

  console.log('Payments seeded.');

  // 8. Complaint for Rahul
  await prisma.complaint.create({
    data: {
      category: 'Electrical',
      tenantId: tenantRahul.id,
      roomId: room305.id,
      priority: 'Medium',
      description: 'Regulator in Room 305 is malfunctioning and stuck at max speed.',
      status: 'Assigned',
      workerId: handyman.id,
      date: '10 May 2025',
    },
  });

  console.log('Complaints seeded.');

  // 9. Notices announcements
  await prisma.notice.createMany({
    data: [
      {
        title: 'Elevator Bi-Monthly Servicing',
        content: 'Main elevator block will be closed for maintenance on Sunday (15th May) between 10:00 AM and 03:00 PM. Please utilize steps.',
        category: 'maintenance',
        date: '11 May 2025',
      },
      {
        title: 'Curfew Security Curfew Reminders',
        content: 'PG gate registers locks strictly at 10:30 PM. Late check-in requests must be filed to warden in advance via dashboard portal.',
        category: 'alert',
        date: '09 May 2025',
      },
    ],
  });

  console.log('Notices seeded.');
  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
