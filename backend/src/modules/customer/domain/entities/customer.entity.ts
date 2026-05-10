export class Customer {
  id: string;
  fullName: string;
  email: string;
  password?: string;
  loyalty_points: number;
  status: boolean;
  createdAt: Date;

  incrementLoyaltyPoints(points: number): void {
    this.loyalty_points += points;
  }
}
