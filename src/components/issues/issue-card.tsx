'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Bug, CheckCircle2, Circle, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import { priorityColors } from '@/lib/badge-colors';

interface IssueCardProps {
  issue: {
    id: string;
    key: string;
    title: string;
    type: string;
    priority: string;
    assignee: {
      id: string;
      name: string | null;
      image: string | null;
    } | null;
    _count: {
      comments: number;
    };
  };
}

const typeIcons = {
  TASK: Circle,
  BUG: Bug,
  STORY: CheckCircle2,
  EPIC: CheckCircle2,
};

export function IssueCard({ issue }: IssueCardProps) {
  const TypeIcon = typeIcons[issue.type as keyof typeof typeIcons] || Circle;

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Link href={`/issues/${issue.id}`}>
      <Card className="p-3 hover:shadow-md transition-shadow cursor-pointer">
        <div className="space-y-2">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-2">
              <TypeIcon className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs font-medium text-muted-foreground">
                {issue.key}
              </span>
            </div>
            <Badge
              variant="secondary"
              className={`text-xs ${
                priorityColors[issue.priority as keyof typeof priorityColors]
              }`}
            >
              {issue.priority}
            </Badge>
          </div>

          <h4 className="text-sm font-medium text-foreground line-clamp-2">
            {issue.title}
          </h4>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center space-x-2">
              {issue._count.comments > 0 && (
                <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                  <MessageSquare className="h-3 w-3" />
                  <span>{issue._count.comments}</span>
                </div>
              )}
            </div>

            {issue.assignee && (
              <Avatar className="h-6 w-6">
                <AvatarImage src={issue.assignee.image || ''} />
                <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                  {issue.assignee.name
                    ? getInitials(issue.assignee.name)
                    : 'U'}
                </AvatarFallback>
              </Avatar>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}