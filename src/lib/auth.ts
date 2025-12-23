
// This is a mock user object. In a real application, this would come from your authentication provider.
// The user object is now primarily managed by Firebase. This mock is for local UI development.
export const mockUser = {
  name: 'Alex Doe',
  email: 'alex.doe@example.com',
  avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw4fHxwZXJzb24lMjBwb3J0cmFpdHxlbnwwfHx8fDE3NjYzOTEyMDB8MA&ixlib=rb-4.1.0&q=80&w=1080',
  targetBand: 7.5,
  level: 'Intermediate',
  isPremium: false,
  subscriptionExpiry: null,
};

export type UserProfile = {
  id: string;
  displayName: string;
  email: string;
  photoURL?: string | null;
  createdAt: any; // Firestore Timestamp
  targetBand?: number;
  level?: 'Beginner' | 'Intermediate' | 'Advanced';
  isPremium?: boolean;
};
