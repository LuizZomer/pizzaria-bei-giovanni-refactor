import { User } from '../entities/user.entity';

export interface CreateUserData {
  fullName: string;
  username: string;
  password: string;
  role: string;
  idnr: string;
  function?: string;
  workload?: string;
  status: boolean;
}

export interface FindAllUsersParams {
  page: number;
  take: number;
  search?: string;
  role?: string;
}

export interface UpdateUserData {
  fullName?: string;
  username?: string;
  password?: string;
  role?: string;
  idnr?: string;
  function?: string;
  workload?: string;
  status?: boolean;
  lastAccess?: Date;
}

export interface IUserRepository {
  create(data: CreateUserData): Promise<void>;
  findAll(params: FindAllUsersParams): Promise<{ users: User[]; usersCount: number }>;
  findOne(id: string): Promise<User | null>;
  findByUsername(username: string): Promise<User | null>;
  update(id: string, data: UpdateUserData): Promise<void>;
  delete(id: string): Promise<void>;
  countByRole(role: string): Promise<number>;
  countByUsername(username: string): Promise<number>;
}
