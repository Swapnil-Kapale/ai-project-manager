import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { chatWithAI } from '@/lib/ai';
import { prisma } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { message } = await req.json();

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'AI service is not configured' },
        { status: 503 }
      );
    }

    // Get user's projects and recent issues for context
    const projects = await prisma.project.findMany({
      where: {
        members: {
          some: {
            userId: session.user.id,
          },
        },
      },
      select: {
        name: true,
        description: true,
      },
      take: 5,
    });

    const issues = await prisma.issue.findMany({
      where: {
        project: {
          members: {
            some: {
              userId: session.user.id,
            },
          },
        },
      },
      select: {
        title: true,
        status: true,
      },
      take: 10,
      orderBy: {
        updatedAt: 'desc',
      },
    });

    const response = await chatWithAI(message, {
      projects: projects.map(p => ({
        ...p,
        description: p.description || undefined
      })),
      issues,
    });

    return NextResponse.json({ response });
  } catch (error) {
    console.error('AI chat error:', error);
    return NextResponse.json(
      { error: 'Failed to get AI response' },
      { status: 500 }
    );
  }
}

