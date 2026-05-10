export class Finance {
  id: string;
  description: string;
  dueDate: Date;
  status: boolean;
  type: string;
  value: number;
  revenueId?: string;
  userId?: string;
  createdAt: Date;
  fullName?: string;

  isOverdue(): boolean {
    return !this.status && this.dueDate < new Date();
  }
}
