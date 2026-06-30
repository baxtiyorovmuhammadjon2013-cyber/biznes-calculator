export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
export const AUTH_EXPIRED_EVENT = 'auth:expired';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'ADMIN' | 'CASHIER';
}

export interface Product {
  _id: string;
  name: string;
  skuCode: string;
  quantity: number;
  costPrice?: number;
  sellingPrice: number;
  minStockLevel: number;
  totalInventoryValue?: number;
  isLowStock?: boolean;
  status?: string;
  category?: { _id: string; name: string } | null;
}

export interface Customer {
  _id: string;
  name: string;
  phone: string;
  totalDebt: number;
}

export interface DashboardStats {
  totalInventoryValue: number | null;
  todayRevenue: number;
  todayNetProfit: number | null;
  lowStockProducts: { id: string; name: string; skuCode: string; quantity: number; minStockLevel: number }[];
  totalProducts: number;
}

export interface MonthlyData {
  month: string;
  kirim: number;
  chiqim: number;
}

export interface StaffMember {
  id: string;
  email: string;
  fullName: string;
  role: string;
  createdAt: string;
}

export interface TransactionItem {
  _id: string;
  type: 'KIRIM' | 'CHIQIM';
  quantity: number;
  pricePerItem: number;
  totalAmount?: number;
  createdAt: string;
  product?: { name: string; skuCode: string; sellingPrice: number };
}

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (res.status === 401 && typeof window !== 'undefined') {
    localStorage.removeItem('token');
    window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT));
  }

  if (!res.ok) throw new Error(data.message || 'Xatolik yuz berdi');
  return data as T;
}

export const authApi = {
  register: (body: { email: string; password: string; fullName: string }) =>
    api<{ token: string; user: User }>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    api<{ token: string; user: User }>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => api<{ user: User }>('/auth/me'),
  staff: () => api<StaffMember[]>('/auth/staff'),
  createStaff: (body: { email: string; password: string; fullName: string }) =>
    api<StaffMember>('/auth/staff', { method: 'POST', body: JSON.stringify(body) }),
  deleteStaff: (id: string) => api(`/auth/staff/${id}`, { method: 'DELETE' }),
};

export const productsApi = {
  list: () => api<Product[]>('/products'),
  getByBarcode: (sku: string) => api<Product>(`/products/barcode/${sku}`),
  create: (body: Partial<Product>) => api<Product>('/products', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: string, body: Partial<Product>) =>
    api<Product>(`/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id: string) => api(`/products/${id}`, { method: 'DELETE' }),
  lowStock: () => api<Product[]>('/products/low-stock'),
  categories: () => api<{ _id: string; name: string }[]>('/products/categories/list'),
  createCategory: (name: string) =>
    api('/products/categories', { method: 'POST', body: JSON.stringify({ name }) }),
};

export const transactionsApi = {
  list: () => api<TransactionItem[]>('/transactions'),
  create: (body: {
    productId: string;
    type: 'KIRIM' | 'CHIQIM';
    quantity: number;
    paymentStatus?: 'PAID' | 'DEBT';
    customerId?: string;
  }) => api('/transactions', { method: 'POST', body: JSON.stringify(body) }),
};

export const customersApi = {
  list: () => api<Customer[]>('/customers'),
  create: (body: { name: string; phone: string }) =>
    api<Customer>('/customers', { method: 'POST', body: JSON.stringify(body) }),
  payDebt: (id: string, amount: number) =>
    api<Customer>(`/customers/${id}/pay-debt`, { method: 'POST', body: JSON.stringify({ amount }) }),
};

export const dashboardApi = {
  stats: () => api<DashboardStats>('/dashboard/stats'),
  analytics: (months = 6) => api<MonthlyData[]>(`/dashboard/analytics?months=${months}`),
};

export function formatMoney(n: number) {
  return new Intl.NumberFormat('uz-UZ').format(Math.round(n)) + ' so\'m';
}
