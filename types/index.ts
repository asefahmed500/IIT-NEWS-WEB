export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  createdAt?: string;
}

export interface Comment {
  id: string;
  text: string;
  userId: string;
  userName: string;
  createdAt: string | Date;
}

export interface News {
  _id: string;
  title: string;
  body: string;
  authorId: string;
  authorName: string;
  comments: Comment[];
  createdAt: string | Date;
  updatedAt?: string | Date;
  deletedAt?: Date | null;
}
