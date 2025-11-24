import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { notFound, redirect } from 'next/navigation';
import { IssueBoard } from '@/components/issues/issue-board';
import { CreateIssueDialog } from '@/components/issues/create-issue-dialog';
import { ManageTeamDialog } from '@/components/projects/manage-team-dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { ArrowLeft, LayoutList } from 'lucide-react';

export default async function ProjectBoardPage(props: {
  params: Promise<{ id: string }>;}) {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect('/login');
  }
  
  const { id } = await props.params;

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      members: {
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
      },
      issues: {
        include: {
          assignee: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
          creator: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
          _count: {
            select: {
              comments: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      },
    },
  });

  if (!project) {
    notFound();
  }

  // Check if user is a project member
  const isMember = project.members.some(
    (member) => member.userId === session.user.id
  );

  if (!isMember) {
    redirect('/projects');
  }

  // Check if user is admin
  const currentMember = project.members.find(
    (member) => member.userId === session.user.id
  );
  const isAdmin = currentMember?.role === 'ADMIN';

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/projects">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>

          <div>
            <div className="flex items-center space-x-3">
              <span className="text-2xl">{project.icon}</span>
              <h2 className="text-3xl font-bold text-foreground">
                {project.name}
              </h2>
              <Badge variant="secondary">{project.key}</Badge>
            </div>
            <p className="mt-1 text-muted-foreground">
              {project.description || 'No description'}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <ManageTeamDialog
            projectId={project.id}
            currentUserId={session.user.id}
            isAdmin={isAdmin}
          />
          <Link href={`/projects/${project.id}/list`}>
            <Button variant="outline">
              <LayoutList className="mr-2 h-4 w-4" />
              List View
            </Button>
          </Link>

          <CreateIssueDialog
            projectId={project.id}
            projectMembers={project.members}
          />
        </div>
      </div>

      {/* Issue Board */}
      <IssueBoard
        projectId={project.id}
        initialIssues={project.issues}
      />
    </div>
  );
}