import { Contact } from '../entities/contact.entity';

export interface CreateContactData {
  type: string;
  value: string;
  customerId: string;
}

export interface UpdateContactData {
  type?: string;
  value?: string;
  customerId?: string;
}

export interface IContactRepository {
  create(data: CreateContactData): Promise<void>;
  findAll(): Promise<Contact[]>;
  findOne(id: string): Promise<Contact | null>;
  update(id: string, data: UpdateContactData): Promise<void>;
  delete(id: string): Promise<void>;
}
