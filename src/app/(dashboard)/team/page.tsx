import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { redirect } from 'next/navigation';
import { ManageTeamDialog } from '@/components/projects/manage-team-dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Users } from 'lucide-react';

export default async function TeamPage() {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect('/login');
  }

  // Get all projects where user is a member
  const projects = await prisma.project.findMany({
    where: {
      members: {
        some: {
          userId: session.user.id,
        },
      },
    },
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

  const roleColors = {
    ADMIN: 'bg-purple-100 text-purple-800',
    MEMBER: 'bg-blue-100 text-blue-800',
    VIEWER: 'bg-gray-100 text-gray-800',
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-foreground">Team Management</h2>
        <p className="mt-2 text-muted-foreground">
          Manage team members across all your projects
        </p>
      </div>

      {projects.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Users className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              No projects yet
            </h3>
            <p className="text-muted-foreground max-w-sm">
              You need to be a member of at least one project to manage teams
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const currentMember = project.members.find(
              (member) => member.userId === session.user.id
            );
            const isAdmin = currentMember?.role === 'ADMIN';

            return (
              <Card key={project.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl">{project.icon}</span>
                      <div>
                        <CardTitle className="text-lg">{project.name}</CardTitle>
                        <p className="text-sm text-gray-500">{project.key}</p>
                      </div>
                    </div>
                    {isAdmin && (
                      <ManageTeamDialog
                        projectId={project.id}
                        currentUserId={session.user.id}
                        isAdmin={isAdmin}
                      />
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="text-sm text-gray-600">
                      {project.members.length} member
                      {project.members.length !== 1 ? 's' : ''}
                    </div>
                    <div className="space-y-2">
                      {project.members.map((member) => (
                        <div
                          key={member.id}
                          className="flex items-center justify-between p-2 border rounded-lg"
                        >
                          <div className="flex items-center space-x-2">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={member.user.image || ''} />
                              <AvatarFallback className="bg-blue-600 text-white text-xs">
                                {member.user.name
                                  ? getInitials(member.user.name)
                                  : 'U'}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-medium">
                                {member.user.name || 'Unknown User'}
                              </p>
                              <p className="text-xs text-gray-500">
                                {member.user.email}
                              </p>
                            </div>
                          </div>
                          <Badge
                            variant="secondary"
                            className={roleColors[member.role]}
                          >
                            {member.role}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

