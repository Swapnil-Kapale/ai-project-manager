'use client';

import Link from 'next/link';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { FolderKanban, Users } from 'lucide-react';

interface ProjectCardProps {
  project: {
    id: string;
    name: string;
    key: string;
    description: string | null;
    icon: string | null;
    members: Array<{
      user: {
        id: string;
        name: string | null;
        email: string;
        image: string | null;
      };
    }>;
    _count: {
      issues: number;
    };
  };
}

export function ProjectCard({ project }: ProjectCardProps) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Link href={`/projects/${project.id}/board`}>
      <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
        <CardHeader>
          <div className="flex items-center space-x-3">
            <div className="text-3xl">{project.icon || '📁'}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                <h3 className="text-lg font-semibold truncate">{project.name}</h3>
                <Badge variant="secondary" className="text-xs">
                  {project.key}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                {project.description || 'No description'}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <div className="flex items-center space-x-1">
              <FolderKanban className="h-4 w-4" />
              <span>{project._count.issues} issues</span>
            </div>
            <div className="flex items-center space-x-1">
              <Users className="h-4 w-4" />
              <span>{project.members.length} members</span>
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <div className="flex -space-x-2">
            {project.members.slice(0, 5).map((member) => (
              <Avatar key={member.user.id} className="border-2 border-card h-8 w-8">
                <AvatarImage src={member.user.image || ''} />
                <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                  {member.user.name ? getInitials(member.user.name) : 'U'}
                </AvatarFallback>
              </Avatar>
            ))}
            {project.members.length > 5 && (
              <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-card bg-muted text-muted-foreground text-xs font-medium">
                +{project.members.length - 5}
              </div>
            )}
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}