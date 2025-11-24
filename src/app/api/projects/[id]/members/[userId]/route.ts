import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// PATCH update member role
export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string; userId: string }> }
) {
  try {
    const params = await context.params;
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { role } = await req.json();

    if (!role) {
      return NextResponse.json(
        { error: 'Role is required' },
        { status: 400 }
      );
    }

    // Check if user is admin of the project
    const projectMember = await prisma.projectMember.findFirst({
      where: {
        projectId: params.id,
        userId: session.user.id,
        role: 'ADMIN',
      },
    });

    if (!projectMember) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Prevent removing the last admin
    if (role !== 'ADMIN') {
      const adminCount = await prisma.projectMember.count({
        where: {
          projectId: params.id,
          role: 'ADMIN',
        },
      });

      if (adminCount <= 1) {
        const currentMember = await prisma.projectMember.findUnique({
          where: {
            projectId_userId: {
              projectId: params.id,
              userId: params.userId,
            },
          },
        });

        if (currentMember?.role === 'ADMIN') {
          return NextResponse.json(
            { error: 'Cannot remove the last admin' },
            { status: 400 }
          );
        }
      }
    }

    // Update member role
    const member = await prisma.projectMember.update({
      where: {
        projectId_userId: {
          projectId: params.id,
          userId: params.userId,
        },
      },
      data: {
        role: role as 'ADMIN' | 'MEMBER' | 'VIEWER',
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    });

    return NextResponse.json(member);
  } catch (error) {
    console.error('Failed to update member:', error);
    return NextResponse.json(
      { error: 'Failed to update member' },
      { status: 500 }
    );
  }
}

// DELETE remove a member from a project
export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string; userId: string }> }
) {
  try {
    const params = await context.params;
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin of the project
    const projectMember = await prisma.projectMember.findFirst({
      where: {
        projectId: params.id,
        userId: session.user.id,
        role: 'ADMIN',
      },
    });

    if (!projectMember) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Prevent removing the last admin
    const adminCount = await prisma.projectMember.count({
      where: {
        projectId: params.id,
        role: 'ADMIN',
      },
    });

    const memberToRemove = await prisma.projectMember.findUnique({
      where: {
        projectId_userId: {
          projectId: params.id,
          userId: params.userId,
        },
      },
    });

    if (memberToRemove?.role === 'ADMIN' && adminCount <= 1) {
      return NextResponse.json(
        { error: 'Cannot remove the last admin' },
        { status: 400 }
      );
    }

    // Prevent removing yourself
    if (params.userId === session.user.id) {
      return NextResponse.json(
        { error: 'Cannot remove yourself from the project' },
        { status: 400 }
      );
    }

    // Remove member
    await prisma.projectMember.delete({
      where: {
        projectId_userId: {
          projectId: params.id,
          userId: params.userId,
        },
      },
    });

    return NextResponse.json({ message: 'Member removed successfully' });
  } catch (error) {
    console.error('Failed to remove member:', error);
    return NextResponse.json(
      { error: 'Failed to remove member' },
      { status: 500 }
    );
  }
}

