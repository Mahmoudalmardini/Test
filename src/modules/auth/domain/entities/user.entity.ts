export class User {
  id: string;
  email: string;
  password: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<User>) {
    Object.assign(this, partial);
  }

  // Helper method to exclude password when returning user data
  toJSON() {
    const { password, ...result } = this;
    return result;
  }
}

