import type { User, Poll, Complaint } from './definitions';

export const users: User[] = [
  {
    id: 'admin-01',
    username: 'Admin',
    email: 'admin@securevote.com',
    aadhar: '000000000000',
    phone: '0000000000',
    password: 'admin',
    isAdmin: true,
  },
  {
    id: 'user-01',
    username: 'John Doe',
    email: 'john@example.com',
    aadhar: '123456789012',
    phone: '9876543210',
    password: 'password',
  },
];

export let polls: Poll[] = [
  {
    id: 'poll-01',
    title: 'Which party should lead the nation?',
    options: [
      { id: 'opt-01', text: 'Party A', votes: 150 },
      { id: 'opt-02', text: 'Party B', votes: 200 },
      { id: 'opt-03', text: 'Party C', votes: 95 },
      { id: 'opt-04', text: 'None of the above', votes: 30 },
    ],
    isActive: true,
    isClosed: false,
  },
  {
    id: 'poll-02',
    title: 'Referendum on New Environmental Policy',
    options: [
        { id: 'opt-05', text: 'Approve', votes: 542 },
        { id: 'opt-06', text: 'Reject', votes: 211 },
    ],
    isActive: false,
    isClosed: true,
  }
];

export let complaints: Complaint[] = [
  {
    id: 'comp-01',
    userId: 'user-01',
    username: 'John Doe',
    complaint: 'I was unable to login for a while yesterday. The server seemed to be down.',
    createdAt: new Date('2023-10-26T10:00:00Z'),
  },
];
