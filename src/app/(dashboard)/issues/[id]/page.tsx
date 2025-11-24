import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { notFound, redirect } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { CommentList } from '@/components/comments/comment-list';
import { FileUpload } from '@/components/issues/file-upload';
import { AttachmentList } from '@/components/issues/attachment-list';
import Link from 'next/link';
import { ArrowLeft, Calendar, User } from 'lucide-react';
import { format } from 'date-fns';
import { priorityColors, statusColors } from '@/lib/badge-colors';

export default async function IssueDetailPage(context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;

  const session = await getServerSession(authOptions);
  if (!session) {
    redirect('/login');
  }

  const issue = await prisma.issue.findUnique({
    where: { id: id },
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
      project: {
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
        },
      },
      comments: {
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
        orderBy: {
          createdAt: 'desc',
        },
      },
    },
  });

  if (!issue) {
    notFound();
  }

  // Check if user is a member
  const isMember = issue.project.members.some(
    (member) => member.userId === session.user.id
  );

  if (!isMember) {
    redirect('/projects');
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };


  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link href={`/projects/${issue.project.id}/board`}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">{issue.project.name}</span>
            <span className="text-sm text-muted-foreground/50">/</span>
            <Badge variant="secondary">{issue.key}</Badge>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card rounded-lg border p-6 space-y-4">
            <h1 className="text-2xl font-bold text-foreground">{issue.title}</h1>

            <div className="flex items-center space-x-4">
              <Badge
                variant="secondary"
                className={statusColors[issue.status as keyof typeof statusColors]}
              >
                {issue.status.replace('_', ' ')}
              </Badge>
              <Badge
                variant="secondary"
                className={
                  priorityColors[issue.priority as keyof typeof priorityColors]
                }
              >
                {issue.priority}
              </Badge>
              <Badge variant="outline">{issue.type}</Badge>
            </div>

            <Separator />

            <div>
              <h3 className="text-sm font-semibold text-foreground mb-2">
                Description
              </h3>
              {issue.description ? (
                <p className="text-foreground whitespace-pre-wrap">
                  {issue.description}
                </p>
              ) : (
                <p className="text-muted-foreground italic">No description provided</p>
              )}
            </div>
          </div>

          {/* Attachments */}
          <div className="bg-card rounded-lg border p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">Attachments</h3>
              <FileUpload issueId={issue.id} />
            </div>
            <AttachmentList issueId={issue.id} />
          </div>

          {/* Comments */}
          <div className="bg-card rounded-lg border p-6">
            <CommentList
              issueId={issue.id}
              initialComments={issue.comments}
              currentUserId={session.user.id}
            />
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="bg-card rounded-lg border p-4 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center">
                <User className="h-4 w-4 mr-2" />
                Assignee
              </h3>
              {issue.assignee ? (
                <div className="flex items-center space-x-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={issue.assignee.image || ''} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                      {issue.assignee.name
                        ? getInitials(issue.assignee.name)
                        : 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{issue.assignee.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {issue.assignee.email}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Unassigned</p>
              )}
            </div>

            <Separator />

            <div>
              <h3 className="text-sm font-semibold text-foreground mb-2">
                Reporter
              </h3>
              <div className="flex items-center space-x-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={issue.creator.image || ''} />
                  <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                    {issue.creator.name ? getInitials(issue.creator.name) : 'U'}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">{issue.creator.name}</p>
                  <p className="text-xs text-muted-foreground">{issue.creator.email}</p>
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center">
                <Calendar className="h-4 w-4 mr-2" />
                Dates
              </h3>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Created:</span>
                  <span className="ml-2 text-foreground">
                    {format(new Date(issue.createdAt), 'MMM dd, yyyy')}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Updated:</span>
                  <span className="ml-2 text-foreground">
                    {format(new Date(issue.updatedAt), 'MMM dd, yyyy')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}