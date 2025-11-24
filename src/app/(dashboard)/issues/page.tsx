import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { ListTodo, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { statusColors, priorityColors, typeColors } from '@/lib/badge-colors';

export default async function IssuesPage() {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect('/login');
  }

  // Get all issues assigned to the current user
  const issues = await prisma.issue.findMany({
    where: {
      assigneeId: session.user.id,
    },
    include: {
      project: {
        select: {
          id: true,
          name: true,
          key: true,
          icon: true,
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
      updatedAt: 'desc',
    },
  });

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };


  // Group issues by status
  const issuesByStatus = {
    TODO: issues.filter((issue) => issue.status === 'TODO'),
    IN_PROGRESS: issues.filter((issue) => issue.status === 'IN_PROGRESS'),
    IN_REVIEW: issues.filter((issue) => issue.status === 'IN_REVIEW'),
    DONE: issues.filter((issue) => issue.status === 'DONE'),
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-foreground flex items-center">
          <ListTodo className="mr-3 h-8 w-8" />
          My Issues
        </h2>
        <p className="mt-2 text-muted-foreground">
          All issues assigned to you across all projects
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              To Do
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{issuesByStatus.TODO.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              In Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{issuesByStatus.IN_PROGRESS.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              In Review
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{issuesByStatus.IN_REVIEW.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Done
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{issuesByStatus.DONE.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Issues List */}
      {issues.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <ListTodo className="h-16 w-16 text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No issues assigned to you
            </h3>
            <p className="text-gray-600 max-w-sm">
              You don&apos;t have any issues assigned to you yet. Issues will appear here once they are assigned to you.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {issues.map((issue) => (
            <Link key={issue.id} href={`/issues/${issue.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-lg">{issue.project.icon}</span>
                        <Badge variant="secondary" className="text-xs">
                          {issue.key}
                        </Badge>
                        <Badge
                          variant="secondary"
                          className={statusColors[issue.status as keyof typeof statusColors]}
                        >
                          {issue.status.replace('_', ' ')}
                        </Badge>
                        <Badge
                          variant="secondary"
                          className={priorityColors[issue.priority as keyof typeof priorityColors]}
                        >
                          {issue.priority}
                        </Badge>
                        <Badge
                          variant="secondary"
                          className={typeColors[issue.type as keyof typeof typeColors]}
                        >
                          {issue.type}
                        </Badge>
                      </div>
                      <h3 className="text-lg font-semibold text-foreground mb-2">
                        {issue.title}
                      </h3>
                      {issue.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                          {issue.description}
                        </p>
                      )}
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <div className="flex items-center space-x-1">
                          <span className="text-sm">{issue.project.icon}</span>
                          <span>{issue.project.name}</span>
                        </div>
                        {issue.dueDate && (
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-4 w-4" />
                            <span>Due {format(new Date(issue.dueDate), 'MMM dd, yyyy')}</span>
                          </div>
                        )}
                        {issue._count.comments > 0 && (
                          <span>{issue._count.comments} comment{issue._count.comments !== 1 ? 's' : ''}</span>
                        )}
                        <span>
                          Updated {format(new Date(issue.updatedAt), 'MMM dd, yyyy')}
                        </span>
                      </div>
                    </div>
                    <div className="ml-4 flex-shrink-0">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={issue.creator.image || ''} />
                        <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                          {issue.creator.name
                            ? getInitials(issue.creator.name)
                            : 'U'}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

