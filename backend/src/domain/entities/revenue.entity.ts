export class Revenue {
  id: string;
  orderId?: string;
  customerId?: string;
  customerName?: string;
  value: number;
  status: boolean;
  date: Date;
  createdAt?: Date;

  toggleStatus(): void {
    this.status = !this.status;
  }
}
