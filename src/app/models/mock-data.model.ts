export interface MockUser {
  id: string;
  name: string;
  avatarUrl: string;
  email: string;
  active?: boolean;
}

export interface MockTask {
  uid: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  dueDate: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  assignee: MockUser | null;
}

export interface MockData {
  users: MockUser[];
  tasks: MockTask[];
} 