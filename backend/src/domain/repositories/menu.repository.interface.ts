import { Menu } from '../entities/menu.entity';

export interface CreateMenuData {
  name: string;
  description: string;
  value: number;
  type: string;
  size: string;
  status: boolean;
}

export interface FindAllMenuParams {
  page: number;
  take: number;
  search?: string;
  size?: string;
  type?: string;
  status?: string;
}

export interface UpdateMenuData {
  name?: string;
  description?: string;
  value?: number;
  type?: string;
  size?: string;
  status?: boolean;
}

export interface IMenuRepository {
  create(data: CreateMenuData): Promise<void>;
  findAll(params: FindAllMenuParams): Promise<{ menuItens: Menu[]; itensCount: number }>;
  findOne(id: string): Promise<Menu | null>;
  update(id: string, data: UpdateMenuData): Promise<void>;
  delete(id: string): Promise<void>;
  count(id: string): Promise<number>;
}
