'use client';

import { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable,type DropResult, } from "@hello-pangea/dnd";
import { IssueCard } from './issue-card';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Issue {
  id: string;
  key: string;
  title: string;
  type: string;
  priority: string;
  status: string;
  assignee: {
    id: string;
    name: string | null;
    image: string | null;
  } | null;
  _count: {
    comments: number;
  };
}

interface IssueBoardProps {
  initialIssues: Issue[];
  projectId: string;
}

const columns = [
  { id: 'TODO', title: 'To Do', color: 'border-muted' },
  { id: 'IN_PROGRESS', title: 'In Progress', color: 'border-blue-500' },
  { id: 'IN_REVIEW', title: 'In Review', color: 'border-yellow-500' },
  { id: 'DONE', title: 'Done', color: 'border-green-500' },
];

export function IssueBoard({ initialIssues, projectId }: IssueBoardProps) {
  const [issues, setIssues] = useState<Issue[]>(initialIssues);

  const getIssuesByStatus = (status: string) => {
    return issues.filter((issue) => issue.status === status);
  };

  const handleDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const newStatus = destination.droppableId;
    const issueId = draggableId;

    // Optimistic update
    setIssues((prevIssues) =>
      prevIssues.map((issue) =>
        issue.id === issueId ? { ...issue, status: newStatus } : issue
      )
    );

    try {
      const response = await fetch(`/api/issues/${issueId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error('Failed to update issue');
      }

      toast.success('Issue updated', {
        description: `Moved to ${columns.find((c) => c.id === newStatus)?.title}`,
      });
    } catch (error) {
      console.error('Failed to update issue:', error);
      // Revert on error
      setIssues(initialIssues);
      toast.error('Failed to update issue', {
        description: 'Please try again',
      });
    }
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {columns.map((column) => (
          <Card key={column.id} className={`border-t-4 ${column.color}`}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center justify-between">
                <span>{column.title}</span>
                <span className="bg-muted text-muted-foreground rounded-full px-2 py-1 text-xs">
                  {getIssuesByStatus(column.id).length}
                </span>
              </CardTitle>
            </CardHeader>
            <Droppable droppableId={column.id}>
              {(provided, snapshot) => (
                <CardContent
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`space-y-2 min-h-[200px] ${
                    snapshot.isDraggingOver ? 'bg-muted/50' : ''
                  }`}
                >
                  {getIssuesByStatus(column.id).map((issue, index) => (
                    <Draggable
                      key={issue.id}
                      draggableId={issue.id}
                      index={index}
                    >
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className={snapshot.isDragging ? 'opacity-50' : ''}
                        >
                          <IssueCard issue={issue} />
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </CardContent>
              )}
            </Droppable>
          </Card>
        ))}
      </div>
    </DragDropContext>
  );
}