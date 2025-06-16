import { CreateUserRequest, UpdateUserRequest, User } from '@/types/user';

// Mock users data - in the future this will be replaced with database calls
const mockUsers: User[] = [
  {
    id: '1',
    username: 'admin',
    email: 'admin@k0rdent.io',
    role: 'admin',
    status: 'active',
    createdAt: '2024-01-01T00:00:00Z',
    lastLogin: new Date().toISOString()
  },
  {
    id: '2',
    username: 'user1',
    email: 'user1@k0rdent.io',
    role: 'user',
    status: 'active',
    createdAt: '2024-01-15T00:00:00Z',
    lastLogin: '2024-01-20T10:30:00Z'
  },
  {
    id: '3',
    username: 'user2',
    email: 'user2@k0rdent.io',
    role: 'user',
    status: 'inactive',
    createdAt: '2024-02-01T00:00:00Z',
    lastLogin: '2024-02-05T14:15:00Z'
  }
];

// Simulate API delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class UsersService {
  static async getUsers(): Promise<User[]> {
    await delay(500); // Simulate network delay
    return [...mockUsers];
  }

  static async getUserById(id: string): Promise<User | null> {
    await delay(300);
    return mockUsers.find((user) => user.id === id) || null;
  }

  static async createUser(userData: CreateUserRequest): Promise<User> {
    await delay(800);

    // Check if username already exists
    if (mockUsers.some((user) => user.username === userData.username)) {
      throw new Error('Username already exists');
    }

    // Check if email already exists
    if (mockUsers.some((user) => user.email === userData.email)) {
      throw new Error('Email already exists');
    }

    const newUser: User = {
      id: Date.now().toString(),
      username: userData.username,
      email: userData.email,
      role: userData.role,
      status: 'active',
      createdAt: new Date().toISOString()
    };

    mockUsers.push(newUser);
    return newUser;
  }

  static async updateUser(
    id: string,
    userData: UpdateUserRequest
  ): Promise<User> {
    await delay(600);

    const userIndex = mockUsers.findIndex((user) => user.id === id);
    if (userIndex === -1) {
      throw new Error('User not found');
    }

    // Check if username already exists (excluding current user)
    if (
      userData.username &&
      mockUsers.some(
        (user) => user.username === userData.username && user.id !== id
      )
    ) {
      throw new Error('Username already exists');
    }

    // Check if email already exists (excluding current user)
    if (
      userData.email &&
      mockUsers.some((user) => user.email === userData.email && user.id !== id)
    ) {
      throw new Error('Email already exists');
    }

    mockUsers[userIndex] = {
      ...mockUsers[userIndex],
      ...userData
    };

    return mockUsers[userIndex];
  }

  static async deleteUser(id: string): Promise<void> {
    await delay(400);

    const userIndex = mockUsers.findIndex((user) => user.id === id);
    if (userIndex === -1) {
      throw new Error('User not found');
    }

    // Prevent deleting the last admin
    const user = mockUsers[userIndex];
    if (user.role === 'admin') {
      const adminCount = mockUsers.filter(
        (u) => u.role === 'admin' && u.id !== id
      ).length;
      if (adminCount === 0) {
        throw new Error('Cannot delete the last admin user');
      }
    }

    mockUsers.splice(userIndex, 1);
  }

  static async toggleUserStatus(id: string): Promise<User> {
    await delay(300);

    const userIndex = mockUsers.findIndex((user) => user.id === id);
    if (userIndex === -1) {
      throw new Error('User not found');
    }

    const user = mockUsers[userIndex];

    // Prevent deactivating the last active admin
    if (user.role === 'admin' && user.status === 'active') {
      const activeAdminCount = mockUsers.filter(
        (u) => u.role === 'admin' && u.status === 'active' && u.id !== id
      ).length;
      if (activeAdminCount === 0) {
        throw new Error('Cannot deactivate the last active admin');
      }
    }

    mockUsers[userIndex].status =
      user.status === 'active' ? 'inactive' : 'active';
    return mockUsers[userIndex];
  }
}
