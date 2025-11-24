import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Create users
  const hashedPassword = await bcrypt.hash('password123', 10);

  const users = await Promise.all([
    prisma.user.upsert({
      where: { email: 'john@example.com' },
      update: {},
      create: {
        email: 'john@example.com',
        name: 'John Doe',
        password: hashedPassword,
        role: 'ADMIN',
      },
    }),
    prisma.user.upsert({
      where: { email: 'jane@example.com' },
      update: {},
      create: {
        email: 'jane@example.com',
        name: 'Jane Smith',
        password: hashedPassword,
        role: 'MEMBER',
      },
    }),
    prisma.user.upsert({
      where: { email: 'bob@example.com' },
      update: {},
      create: {
        email: 'bob@example.com',
        name: 'Bob Johnson',
        password: hashedPassword,
        role: 'MEMBER',
      },
    }),
    prisma.user.upsert({
      where: { email: 'alice@example.com' },
      update: {},
      create: {
        email: 'alice@example.com',
        name: 'Alice Williams',
        password: hashedPassword,
        role: 'MEMBER',
      },
    }),
  ]);

  console.log(`✅ Created ${users.length} users`);

  // Create projects
  const projects = await Promise.all([
    prisma.project.upsert({
      where: { key: 'WEB' },
      update: {},
      create: {
        name: 'Website Redesign',
        key: 'WEB',
        description: 'Complete redesign of the company website with modern UI/UX',
        icon: '🌐',
        creatorId: users[0].id,
        members: {
          create: [
            { userId: users[0].id, role: 'ADMIN' },
            { userId: users[1].id, role: 'MEMBER' },
            { userId: users[2].id, role: 'MEMBER' },
          ],
        },
      },
    }),
    prisma.project.upsert({
      where: { key: 'MOB' },
      update: {},
      create: {
        name: 'Mobile App',
        key: 'MOB',
        description: 'Development of iOS and Android mobile application',
        icon: '📱',
        creatorId: users[1].id,
        members: {
          create: [
            { userId: users[1].id, role: 'ADMIN' },
            { userId: users[0].id, role: 'MEMBER' },
            { userId: users[3].id, role: 'MEMBER' },
          ],
        },
      },
    }),
    prisma.project.upsert({
      where: { key: 'API' },
      update: {},
      create: {
        name: 'API Development',
        key: 'API',
        description: 'RESTful API development and documentation',
        icon: '⚡',
        creatorId: users[0].id,
        members: {
          create: [
            { userId: users[0].id, role: 'ADMIN' },
            { userId: users[2].id, role: 'MEMBER' },
            { userId: users[3].id, role: 'VIEWER' },
          ],
        },
      },
    }),
  ]);

  console.log(`✅ Created ${projects.length} projects`);

  // Create issues for Website Redesign project
  const webProject = projects[0];
  const webIssues = await Promise.all([
    prisma.issue.create({
      data: {
        key: `${webProject.key}-1`,
        title: 'Design new homepage layout',
        description: 'Create a modern, responsive homepage design that showcases our products and services. Include hero section, features, testimonials, and CTA sections.',
        type: 'STORY',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        projectId: webProject.id,
        creatorId: users[0].id,
        assigneeId: users[1].id,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      },
    }),
    prisma.issue.create({
      data: {
        key: `${webProject.key}-2`,
        title: 'Fix mobile navigation menu bug',
        description: 'The mobile navigation menu is not closing when clicking outside the menu area. Need to add click-outside handler.',
        type: 'BUG',
        status: 'TODO',
        priority: 'MEDIUM',
        projectId: webProject.id,
        creatorId: users[1].id,
        assigneeId: users[2].id,
      },
    }),
    prisma.issue.create({
      data: {
        key: `${webProject.key}-3`,
        title: 'Implement dark mode toggle',
        description: 'Add a theme toggle button in the header that allows users to switch between light and dark modes. Persist preference in localStorage.',
        type: 'TASK',
        status: 'DONE',
        priority: 'LOW',
        projectId: webProject.id,
        creatorId: users[0].id,
        assigneeId: users[1].id,
      },
    }),
    prisma.issue.create({
      data: {
        key: `${webProject.key}-4`,
        title: 'Optimize images for web',
        description: 'Compress and optimize all images to reduce page load time. Use WebP format where possible.',
        type: 'TASK',
        status: 'IN_REVIEW',
        priority: 'MEDIUM',
        projectId: webProject.id,
        creatorId: users[2].id,
        assigneeId: users[1].id,
      },
    }),
    prisma.issue.create({
      data: {
        key: `${webProject.key}-5`,
        title: 'Website Redesign Epic',
        description: 'Complete redesign of all pages including homepage, about, services, and contact pages.',
        type: 'EPIC',
        status: 'IN_PROGRESS',
        priority: 'URGENT',
        projectId: webProject.id,
        creatorId: users[0].id,
        assigneeId: users[0].id,
        aiGenerated: true,
      },
    }),
  ]);

  // Create issues for Mobile App project
  const mobProject = projects[1];
  const mobIssues = await Promise.all([
    prisma.issue.create({
      data: {
        key: `${mobProject.key}-1`,
        title: 'Setup React Native project',
        description: 'Initialize React Native project with TypeScript, navigation, and state management setup.',
        type: 'TASK',
        status: 'DONE',
        priority: 'HIGH',
        projectId: mobProject.id,
        creatorId: users[1].id,
        assigneeId: users[1].id,
      },
    }),
    prisma.issue.create({
      data: {
        key: `${mobProject.key}-2`,
        title: 'User authentication flow',
        description: 'Implement login, registration, and password reset functionality with secure token management.',
        type: 'STORY',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        projectId: mobProject.id,
        creatorId: users[1].id,
        assigneeId: users[0].id,
      },
    }),
    prisma.issue.create({
      data: {
        key: `${mobProject.key}-3`,
        title: 'App crashes on iOS 15',
        description: 'The app crashes immediately after launch on iOS 15 devices. Need to investigate and fix compatibility issues.',
        type: 'BUG',
        status: 'TODO',
        priority: 'URGENT',
        projectId: mobProject.id,
        creatorId: users[3].id,
        assigneeId: users[1].id,
      },
    }),
  ]);

  // Create issues for API project
  const apiProject = projects[2];
  const apiIssues = await Promise.all([
    prisma.issue.create({
      data: {
        key: `${apiProject.key}-1`,
        title: 'Design API endpoints structure',
        description: 'Plan and document the REST API endpoints structure, request/response formats, and error handling.',
        type: 'TASK',
        status: 'DONE',
        priority: 'HIGH',
        projectId: apiProject.id,
        creatorId: users[0].id,
        assigneeId: users[0].id,
      },
    }),
    prisma.issue.create({
      data: {
        key: `${apiProject.key}-2`,
        title: 'Implement user authentication endpoints',
        description: 'Create POST /auth/login, POST /auth/register, and POST /auth/refresh endpoints with JWT tokens.',
        type: 'STORY',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        projectId: apiProject.id,
        creatorId: users[0].id,
        assigneeId: users[2].id,
      },
    }),
  ]);

  const allIssues = [...webIssues, ...mobIssues, ...apiIssues];
  console.log(`✅ Created ${allIssues.length} issues`);

  // Create comments
  const comments = await Promise.all([
    prisma.comment.create({
      data: {
        content: 'Great progress! The design looks amazing. Can we also add animations to the hero section?',
        issueId: webIssues[0].id,
        userId: users[1].id,
      },
    }),
    prisma.comment.create({
      data: {
        content: 'I\'ve started working on this. Will have a fix ready by tomorrow.',
        issueId: webIssues[1].id,
        userId: users[2].id,
      },
    }),
    prisma.comment.create({
      data: {
        content: 'This is completed and ready for review. All tests are passing.',
        issueId: webIssues[2].id,
        userId: users[1].id,
      },
    }),
    prisma.comment.create({
      data: {
        content: 'The authentication flow is working well. Just need to add biometric login support.',
        issueId: mobIssues[1].id,
        userId: users[0].id,
      },
    }),
    prisma.comment.create({
      data: {
        content: 'Found the issue - it\'s related to the navigation library version. Updating now.',
        issueId: mobIssues[2].id,
        userId: users[1].id,
      },
    }),
  ]);

  console.log(`✅ Created ${comments.length} comments`);

  console.log('\n🎉 Seed completed successfully!');
  console.log('\n📝 Test Credentials:');
  console.log('   Email: john@example.com | Password: password123');
  console.log('   Email: jane@example.com | Password: password123');
  console.log('   Email: bob@example.com | Password: password123');
  console.log('   Email: alice@example.com | Password: password123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

