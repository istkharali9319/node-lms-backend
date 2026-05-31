require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');

const USERS = [
  {
    name: 'Super Admin',
    email: 'admin@learnsphere.com',
    password: 'Admin@1234',
    role: 'admin',
    headline: 'Platform Administrator',
    bio: 'Managing the LearnSphere platform.',
    isEmailVerified: true,
    isActive: true,
  },
  {
    name: 'John Instructor',
    email: 'instructor@learnsphere.com',
    password: 'Teacher@1234',
    role: 'instructor',
    headline: 'Senior Web Developer & Educator',
    bio: 'Passionate about teaching modern web development with 10+ years of industry experience.',
    isEmailVerified: true,
    isActive: true,
  },
  {
    name: 'Jane Student',
    email: 'student@learnsphere.com',
    password: 'Student@1234',
    role: 'student',
    headline: 'Aspiring Full Stack Developer',
    bio: 'Learning web development and looking to break into the tech industry.',
    isEmailVerified: true,
    isActive: true,
  },
];

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  let created = 0;
  let skipped = 0;

  for (const userData of USERS) {
    const existing = await User.findOne({ email: userData.email });
    if (existing) {
      console.log(`⚠️  Already exists — ${existing.role}: ${existing.email}`);
      skipped++;
      continue;
    }
    await User.create(userData);
    console.log(`✅ Created ${userData.role.padEnd(10)} — ${userData.email}  /  password: ${userData.password}`);
    created++;
  }

  console.log(`\n📊 Done — ${created} created, ${skipped} skipped`);
  process.exit(0);
};

seed().catch((e) => { console.error(e); process.exit(1); });
