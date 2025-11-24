// Theme-aware badge color utilities following shadcn pattern

export const priorityColors = {
  LOW: 'bg-muted text-muted-foreground',
  MEDIUM: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  HIGH: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
  URGENT: 'bg-red-500/10 text-red-600 dark:text-red-400',
};

export const statusColors = {
  TODO: 'bg-muted text-muted-foreground',
  IN_PROGRESS: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  IN_REVIEW: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400',
  DONE: 'bg-green-500/10 text-green-600 dark:text-green-400',
};

export const typeColors = {
  TASK: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  BUG: 'bg-red-500/10 text-red-600 dark:text-red-400',
  STORY: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  EPIC: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
};

export const roleColors = {
  ADMIN: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  MEMBER: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  VIEWER: 'bg-muted text-muted-foreground',
};

