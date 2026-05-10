export class User {
  id: string;
  fullName: string;
  username: string;
  password?: string;
  role: string;
  idnr: string;
  function?: string;
  workload?: string;
  status: boolean;
  lastAccess?: Date;
  createdAt: Date;
  updateAt: Date;
}
