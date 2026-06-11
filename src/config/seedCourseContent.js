/**
 * Seed script: adds 10-section dummy curriculum to all published courses
 * that currently have no sections.
 *
 * Usage:  node src/config/seedCourseContent.js
 */
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const Course   = require('../models/Course');

/* ── topic-aware section templates ──────────────────────── */
const GENERIC_CURRICULUM = [
  {
    title: 'Getting Started',
    lessons: [
      { title: 'Welcome & Course Overview',        videoDuration: 5,  isFree: true  },
      { title: 'Setting Up Your Environment',      videoDuration: 10, isFree: false },
      { title: 'Your First Project',               videoDuration: 12, isFree: false },
    ],
  },
  {
    title: 'Core Fundamentals',
    lessons: [
      { title: 'Key Concepts Explained',           videoDuration: 15, isFree: true  },
      { title: 'Working with Variables & Types',   videoDuration: 18, isFree: false },
      { title: 'Control Flow & Logic',             videoDuration: 22, isFree: false },
      { title: 'Practice Exercise 1',              videoDuration: 10, isFree: false },
    ],
  },
  {
    title: 'Functions & Modules',
    lessons: [
      { title: 'Writing Reusable Functions',       videoDuration: 20, isFree: false },
      { title: 'Working with Built-in Libraries',  videoDuration: 16, isFree: false },
      { title: 'Project: Build a Small App',       videoDuration: 30, isFree: false },
    ],
  },
  {
    title: 'Data Structures',
    lessons: [
      { title: 'Lists & Arrays',                   videoDuration: 14, isFree: false },
      { title: 'Dictionaries & Maps',              videoDuration: 17, isFree: false },
      { title: 'Stacks, Queues & Sets',            videoDuration: 19, isFree: false },
      { title: 'Choosing the Right Structure',     videoDuration: 11, isFree: false },
    ],
  },
  {
    title: 'Object-Oriented Programming',
    lessons: [
      { title: 'Classes & Objects',                videoDuration: 24, isFree: false },
      { title: 'Inheritance & Polymorphism',       videoDuration: 28, isFree: false },
      { title: 'Encapsulation & Abstraction',      videoDuration: 20, isFree: false },
    ],
  },
  {
    title: 'Error Handling & Debugging',
    lessons: [
      { title: 'Understanding Common Errors',      videoDuration: 12, isFree: false },
      { title: 'Try / Catch / Finally Patterns',   videoDuration: 15, isFree: false },
      { title: 'Debugging Tools & Strategies',     videoDuration: 18, isFree: false },
    ],
  },
  {
    title: 'Working with APIs & Data',
    lessons: [
      { title: 'What is an API?',                  videoDuration: 8,  isFree: true  },
      { title: 'Making HTTP Requests',             videoDuration: 22, isFree: false },
      { title: 'Handling Authentication',          videoDuration: 25, isFree: false },
      { title: 'Project: Real API Integration',    videoDuration: 35, isFree: false },
    ],
  },
  {
    title: 'Testing & Quality Assurance',
    lessons: [
      { title: 'Why Testing Matters',              videoDuration: 9,  isFree: false },
      { title: 'Unit Testing Basics',              videoDuration: 20, isFree: false },
      { title: 'Integration & End-to-End Tests',   videoDuration: 18, isFree: false },
    ],
  },
  {
    title: 'Performance & Optimization',
    lessons: [
      { title: 'Profiling & Benchmarking',         videoDuration: 14, isFree: false },
      { title: 'Common Performance Bottlenecks',   videoDuration: 16, isFree: false },
      { title: 'Caching, Lazy Loading & More',     videoDuration: 20, isFree: false },
    ],
  },
  {
    title: 'Final Project & Next Steps',
    lessons: [
      { title: 'Capstone Project Introduction',    videoDuration: 10, isFree: false },
      { title: 'Building the Final Project',       videoDuration: 45, isFree: false },
      { title: 'Code Review & Refactoring',        videoDuration: 25, isFree: false },
      { title: 'Career Paths & Where to Go Next',  videoDuration: 8,  isFree: false },
    ],
  },
];

/* inject topic keyword into section/lesson titles where sensible */
function buildCurriculum(courseTitle) {
  const topic = courseTitle.split(/\s+/).slice(0, 2).join(' ');
  return GENERIC_CURRICULUM.map((sec, si) => ({
    title: sec.title,
    order: si + 1,
    lessons: sec.lessons.map((l, li) => ({
      title:         si === 0 && li === 0 ? `Welcome to ${topic}` : l.title,
      description:   '',
      videoUrl:      '',
      videoDuration: l.videoDuration,
      isFree:        l.isFree,
      order:         li + 1,
    })),
  }));
}

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  const courses = await Course.find({ status: 'published' });
  console.log(`Found ${courses.length} published courses`);

  let seeded = 0;
  for (const course of courses) {
    if (course.sections && course.sections.length > 0) {
      console.log(`  ⏭  Skipping "${course.title}" — already has content`);
      continue;
    }

    const sections      = buildCurriculum(course.title);
    const totalLessons  = sections.reduce((a, s) => a + s.lessons.length, 0);
    const totalDuration = sections.reduce((a, s) => a + s.lessons.reduce((b, l) => b + l.videoDuration, 0), 0);

    course.sections      = sections;
    course.totalLessons  = totalLessons;
    course.totalDuration = totalDuration;
    await course.save();

    console.log(`  ✅ "${course.title}" — ${sections.length} sections, ${totalLessons} lessons, ${totalDuration} min`);
    seeded++;
  }

  console.log(`\nDone! Seeded ${seeded} course(s).`);
  await mongoose.disconnect();
}

run().catch((err) => { console.error(err); process.exit(1); });
