import { Contact } from '../entities/contact.entity';

export interface CreateContactData {
  name: string;
  email?: string;
  phone?: string;
  type: string;
  message?: string;
  status?: boolean;
}

export interface UpdateContactData {
  name?: string;
  email?: string;
  phone?: string;
  type?: string;
  message?: string;
  status?: boolean;
}

export interface IContactRepository {
  create(data: CreateContactData): Promise<void>;
  findAll(): Promise<Contact[]>;
  findOne(id: string): Promise<Contact | null>;
  update(id: string, data: UpdateContactData): Promise<void>;
  delete(id: string): Promise<void>;
}
