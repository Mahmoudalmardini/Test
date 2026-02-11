import { PrismaClient, LeadStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create test user with hashed password
  const hashedPassword = await bcrypt.hash('Test@1234', 10);
  
  const user = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      password: hashedPassword,
    },
  });

  console.log('✅ Created test user:', user.email);

  // Sample lead names
  const names = [
    'John Smith',
    'Sarah Johnson',
    'Michael Brown',
    'Emily Davis',
    'David Wilson',
    'Jessica Martinez',
    'James Anderson',
    'Jennifer Taylor',
    'Robert Thomas',
    'Linda Garcia',
    'William Rodriguez',
    'Mary Martinez',
    'Richard Lee',
    'Patricia White',
    'Charles Harris',
    'Barbara Clark',
    'Joseph Lewis',
    'Susan Robinson',
    'Thomas Walker',
    'Nancy Hall',
    'Christopher Allen',
    'Karen Young',
    'Daniel King',
    'Betty Wright',
    'Matthew Lopez',
    'Dorothy Hill',
    'Anthony Scott',
    'Margaret Green',
    'Mark Adams',
    'Lisa Baker',
    'Donald Nelson',
    'Sandra Carter',
    'Steven Mitchell',
    'Ashley Perez',
    'Paul Roberts',
    'Kimberly Turner',
    'Andrew Phillips',
    'Elizabeth Campbell',
    'Joshua Parker',
    'Donna Evans',
    'Kenneth Edwards',
    'Michelle Collins',
    'Kevin Stewart',
    'Carol Sanchez',
    'Brian Morris',
    'Amanda Rogers',
    'George Reed',
    'Melissa Cook',
    'Edward Morgan',
    'Deborah Bell',
  ];

  const statuses = [LeadStatus.new, LeadStatus.contacted, LeadStatus.qualified, LeadStatus.lost];

  // Create 50 sample leads
  const leads = [];
  for (let i = 0; i < 50; i++) {
    const name = names[i];
    const firstName = name.split(' ')[0].toLowerCase();
    const lastName = name.split(' ')[1].toLowerCase();
    const email = `${firstName}.${lastName}@example.com`;
    const phone = `+1-555-${String(Math.floor(Math.random() * 900) + 100).padStart(3, '0')}-${String(Math.floor(Math.random() * 9000) + 1000).padStart(4, '0')}`;
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const value = (Math.random() * 50000 + 1000).toFixed(2);
    
    // Create dates spread over the last 60 days
    const daysAgo = Math.floor(Math.random() * 60);
    const createdAt = new Date();
    createdAt.setDate(createdAt.getDate() - daysAgo);

    leads.push({
      name,
      email,
      phone,
      status,
      value,
      createdAt,
    });
  }

  // Bulk create leads
  const createdLeads = await prisma.lead.createMany({
    data: leads,
    skipDuplicates: true,
  });

  console.log(`✅ Created ${createdLeads.count} sample leads`);
  console.log('');
  console.log('🎉 Seed completed successfully!');
  console.log('');
  console.log('Test credentials:');
  console.log('  Email: test@example.com');
  console.log('  Password: Test@1234');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

