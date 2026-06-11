require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const Blog = require('../models/Blog');

const BLOGS = [
  {
    title: 'Getting Started with React in 2025',
    excerpt: 'A complete beginner guide to React, covering hooks, state management, and building your first app.',
    content: `React remains the most popular frontend library in 2025. In this guide we'll walk through the fundamentals: components, props, state with useState, side effects with useEffect, and how to structure a real application.\n\nWe'll build a small todo app that demonstrates all these concepts in a practical way. By the end you'll have a solid foundation to start building your own React projects.`,
    coverImage: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&q=80',
    authorName: 'Admin',
    category: 'Programming',
    tags: ['react', 'javascript', 'frontend', 'beginner'],
    status: 'published',
    featured: true,
    views: 1842,
    readTime: 8,
  },
  {
    title: 'Mastering Tailwind CSS: Tips and Tricks',
    excerpt: 'Level up your Tailwind CSS skills with these advanced techniques, custom plugins, and design patterns.',
    content: `Tailwind CSS has transformed how developers write styles. This post explores advanced usage: creating custom design tokens, building reusable component classes with @apply, using arbitrary values, and integrating Tailwind with component libraries.\n\nWe also cover dark mode strategies, responsive design patterns, and how to keep your utility classes maintainable in large projects.`,
    coverImage: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80',
    authorName: 'Admin',
    category: 'Design',
    tags: ['css', 'tailwind', 'design', 'frontend'],
    status: 'published',
    featured: false,
    views: 956,
    readTime: 6,
  },
  {
    title: 'Building RESTful APIs with Node.js and Express',
    excerpt: 'Learn how to design and implement production-ready REST APIs using Node.js, Express, and MongoDB.',
    content: `In this comprehensive tutorial, we build a fully functional REST API from scratch. Topics covered include: project structure, middleware, authentication with JWT, input validation, error handling, rate limiting, and deployment.\n\nWe follow best practices throughout: consistent response shapes, proper HTTP status codes, environment-based configuration, and security hardening with helmet and mongo-sanitize.`,
    coverImage: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=800&q=80',
    authorName: 'Admin',
    category: 'Tutorial',
    tags: ['nodejs', 'express', 'api', 'mongodb', 'backend'],
    status: 'published',
    featured: true,
    views: 2341,
    readTime: 12,
  },
  {
    title: 'Understanding JavaScript Closures',
    excerpt: 'Closures are one of the most powerful (and confusing) features of JavaScript. Let\'s demystify them.',
    content: `A closure is the combination of a function bundled together with references to its surrounding state. In JavaScript, closures are created every time a function is created.\n\nThis post uses clear, practical examples to explain lexical scope, the closure mechanism, common use cases (data privacy, factory functions, memoization), and the classic loop gotcha that trips up many developers.`,
    coverImage: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=800&q=80',
    authorName: 'Admin',
    category: 'Programming',
    tags: ['javascript', 'closures', 'fundamentals'],
    status: 'published',
    featured: false,
    views: 1103,
    readTime: 7,
  },
  {
    title: 'The Complete Guide to MongoDB Aggregation Pipeline',
    excerpt: 'Master the MongoDB aggregation framework to perform complex data transformations and analytics.',
    content: `MongoDB's aggregation pipeline is incredibly powerful for data processing. We cover all the essential stages: $match, $group, $project, $sort, $limit, $skip, $lookup, $unwind, and $facet.\n\nReal examples include: calculating revenue by month, finding top-performing products, building leaderboards, and joining collections without multiple queries.`,
    coverImage: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80',
    authorName: 'Admin',
    category: 'Tutorial',
    tags: ['mongodb', 'database', 'aggregation', 'backend'],
    status: 'published',
    featured: false,
    views: 788,
    readTime: 10,
  },
  {
    title: 'Career Advice: From Junior to Senior Developer',
    excerpt: 'Practical strategies and mindset shifts to accelerate your growth from junior to senior engineer.',
    content: `The jump from junior to senior isn't just about writing more code — it's about ownership, communication, and system thinking.\n\nKey topics: how to ask better questions, how to own problems end-to-end, code review etiquette, writing documentation that people actually read, navigating technical disagreements, and building your personal brand as a developer.`,
    coverImage: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&q=80',
    authorName: 'Admin',
    category: 'Career',
    tags: ['career', 'softskills', 'growth', 'developer'],
    status: 'published',
    featured: true,
    views: 3192,
    readTime: 9,
  },
  {
    title: 'Introduction to TypeScript for JavaScript Developers',
    excerpt: 'TypeScript adds static types to JavaScript. Here\'s everything you need to know to get started quickly.',
    content: `If you already know JavaScript, TypeScript is surprisingly approachable. This intro covers: basic types, interfaces, generics, type narrowing, utility types, and how to gradually adopt TypeScript in an existing JavaScript project.\n\nWe also look at common patterns and pitfalls, and why TypeScript catches entire classes of bugs before they reach production.`,
    coverImage: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&q=80',
    authorName: 'Admin',
    category: 'Programming',
    tags: ['typescript', 'javascript', 'types', 'developer'],
    status: 'published',
    featured: false,
    views: 1567,
    readTime: 8,
  },
  {
    title: 'Docker for Web Developers: A Practical Introduction',
    excerpt: 'Learn Docker from the ground up and containerize your web applications for consistent deployments.',
    content: `Docker eliminates "it works on my machine" problems. This guide starts with the fundamentals — images, containers, volumes, networks — and builds up to a practical docker-compose setup for a full-stack web app.\n\nWe Dockerize a Node + React + MongoDB application, set up hot-reloading for development, and configure production-optimized multi-stage builds.`,
    coverImage: 'https://images.unsplash.com/photo-1587620962725-abab19836100?w=800&q=80',
    authorName: 'Admin',
    category: 'Technology',
    tags: ['docker', 'devops', 'deployment', 'containers'],
    status: 'draft',
    featured: false,
    views: 0,
    readTime: 11,
  },
  {
    title: 'State Management in 2025: Redux vs Zustand vs Jotai',
    excerpt: 'A comparison of the most popular React state management solutions to help you pick the right one.',
    content: `State management has evolved dramatically. Redux Toolkit has made Redux much more ergonomic, while lightweight alternatives like Zustand and Jotai have gained massive traction.\n\nThis post compares each solution on: boilerplate, performance, devtools, learning curve, and ecosystem fit. We use the same todo+auth example in each library so you can see an apples-to-apples comparison.`,
    coverImage: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=800&q=80',
    authorName: 'Admin',
    category: 'Technology',
    tags: ['react', 'redux', 'zustand', 'state-management'],
    status: 'published',
    featured: false,
    views: 892,
    readTime: 7,
  },
  {
    title: 'Designing Better User Interfaces: Core Principles',
    excerpt: 'Explore the fundamental design principles that separate good UIs from great ones.',
    content: `Great UI design isn't about making things look pretty — it's about helping users accomplish their goals with minimal friction.\n\nThis post covers: visual hierarchy, spacing and rhythm, color theory for interfaces, typography choices, micro-interactions, loading states, error messages, and accessibility fundamentals. Includes before/after examples and practical checklists.`,
    coverImage: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=80',
    authorName: 'Admin',
    category: 'Design',
    tags: ['design', 'ui', 'ux', 'accessibility'],
    status: 'published',
    featured: false,
    views: 1234,
    readTime: 8,
  },
];

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  let created = 0;
  let skipped = 0;

  for (const blogData of BLOGS) {
    const existing = await Blog.findOne({ title: blogData.title });
    if (existing) {
      console.log(`⚠️  Already exists — "${existing.title}"`);
      skipped++;
      continue;
    }
    await Blog.create(blogData);
    console.log(`✅ Created blog — "${blogData.title}"`);
    created++;
  }

  console.log(`\n📊 Done — ${created} created, ${skipped} skipped`);
  process.exit(0);
};

seed().catch((e) => { console.error(e); process.exit(1); });
