export const INJECTION_TOKENS = {
  USER_REPOSITORY:     Symbol('IUserRepository'),
  CUSTOMER_REPOSITORY: Symbol('ICustomerRepository'),
  ORDER_REPOSITORY:    Symbol('IOrderRepository'),
  MENU_REPOSITORY:     Symbol('IMenuRepository'),
  REVENUE_REPOSITORY:  Symbol('IRevenueRepository'),
  FINANCE_REPOSITORY:  Symbol('IFinanceRepository'),
  CONTACT_REPOSITORY:  Symbol('IContactRepository'),
  JWT_SERVICE:         Symbol('IJwtService'),
  PASSWORD_HASHER:     Symbol('IPasswordHasher'),
} as const;
