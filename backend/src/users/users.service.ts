import { Injectable } from "@nestjs/common";

export type User = {
  id: string;
  email: string;
  name: string;
  picture: string;
};

@Injectable()
export class UsersService {
  private readonly users: User[] = [];

  findOrCreate(user: User): User {
    const existingUser = this.findById(user.id);

    if (existingUser) {
      existingUser.email = user.email;
      existingUser.name = user.name;
      existingUser.picture = user.picture;
      return existingUser;
    }

    this.users.push(user);
    return user;
  }

  findById(id: string): User | undefined {
    return this.users.find((user) => user.id === id);
  }
}
