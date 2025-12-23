import { placeholderImages } from './placeholder-images.json';

// This is a mock user object. In a real application, this would come from your authentication provider.
export const user = {
  name: 'Alex Doe',
  email: 'alex.doe@example.com',
  avatarUrl: placeholderImages.find(p => p.id === 'user-avatar')?.imageUrl || 'https://picsum.photos/seed/avatar1/100/100',
  targetBand: 7.5,
  level: 'Intermediate',
  isPremium: false,
  subscriptionExpiry: null,
};

export type User = typeof user;
