export type User = {
  id: string;
  username: string;
  email: string;
  aadhar: string;
  phone: string;
  password?: string;
  faceData?: boolean; // Simplified for simulation
  isAdmin?: boolean;
};

export type PollOption = {
  id: string;
  text: string;
  votes: number;
};

export type Poll = {
  id: string;
  title: string;
  options: PollOption[];
  isActive: boolean;
  isClosed: boolean;
};

export type Complaint = {
  id: string;
  userId: string;
  username: string;
  complaint: string;
  createdAt: Date;
};
