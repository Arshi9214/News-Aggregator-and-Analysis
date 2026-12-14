export interface User {
  id: string;
  name: string;
  email?: string;
  createdAt: string;
  lastLogin: string;
}

export class UserManager {
  static async createUser() {
    throw new Error('Authentication disabled - no login required');
  }
  static async resetPassword() {
    throw new Error('Authentication disabled');
  }
  static async loginUser() {
    throw new Error('Authentication disabled - no login required');
  }
  static logout(): void {
    localStorage.removeItem('newsapp_current_user');
    console.log('Authentication disabled');
  }
  static getCurrentUser(): User | null {
    return null;
  }
  static setCurrentUser(): void {}
  static async getAllUsers(): Promise<User[]> {
    return [];
  }
}
