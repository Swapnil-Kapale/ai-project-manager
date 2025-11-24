import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FolderKanban, ListTodo, CheckCircle2, Clock } from 'lucide-react';
import { statusColors } from '@/lib/badge-colors';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  // Fetch user stats
  const [projectCount, totalIssues, assignedIssues, completedIssues] = await Promise.all([
    prisma.project.count({
      where: {
        members: {
          some: {
            userId: session?.user?.id,
          },
        },
      },
    }),
    prisma.issue.count({
      where: {
        project: {
          members: {
            some: {
              userId: session?.user?.id,
            },
          },
        },
      },
    }),
    prisma.issue.count({
      where: {
        assigneeId: session?.user?.id,
        status: {
          in: ['TODO', 'IN_PROGRESS', 'IN_REVIEW'],
        },
      },
    }),
    prisma.issue.count({
      where: {
        assigneeId: session?.user?.id,
        status: 'DONE',
      },
    }),
  ]);

  const stats = [
    {
      name: 'Projects',
      value: projectCount,
      icon: FolderKanban,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-500/10',
    },
    {
      name: 'Total Issues',
      value: totalIssues,
      icon: ListTodo,
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-500/10',
    },
    {
      name: 'Assigned to Me',
      value: assignedIssues,
      icon: Clock,
      color: 'text-orange-600 dark:text-orange-400',
      bgColor: 'bg-orange-500/10',
    },
    {
      name: 'Completed',
      value: completedIssues,
      icon: CheckCircle2,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-500/10',
    },
  ];

  // Fetch recent issues
  const recentIssues = await prisma.issue.findMany({
    where: {
      assigneeId: session?.user?.id,
    },
    include: {
      project: true,
      assignee: true,
    },
    orderBy: {
      updatedAt: 'desc',
    },
    take: 5,
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-foreground">Dashboard</h2>
        <p className="mt-2 text-muted-foreground">
          Overview of your projects and tasks
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.name}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.name}
              </CardTitle>
              <div className={`rounded-lg p-2 ${stat.bgColor}`}>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Issues */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Issues</CardTitle>
        </CardHeader>
        <CardContent>
          {recentIssues.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No issues assigned to you yet
            </div>
          ) : (
            <div className="space-y-4">
              {recentIssues.map((issue) => (
                <div
                  key={issue.id}
                  className="flex items-center justify-between border-b border-border pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-muted-foreground">
                        {issue.key}
                      </span>
                      <span className="text-sm font-medium text-foreground">
                        {issue.title}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {issue.project.name}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                        statusColors[issue.status as keyof typeof statusColors]
                      }`}
                    >
                      {issue.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}