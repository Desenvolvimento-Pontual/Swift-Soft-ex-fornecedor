import axios from 'utils/axios';
import type { Customer } from './customers';

export type UserCustomer = Customer;

export async function listUserCustomers(userId: string): Promise<UserCustomer[]> {
  const { data } = await axios.get<{ data?: Customer[] } | Customer[]>(`/users/${userId}/customers`);
  // aceita payload cru ou wrapper { data }
  // @ts-ignore
  return Array.isArray(data) ? (data as Customer[]) : (data?.data ?? []);
}

export async function addUserCustomer(userId: string, customerId: string): Promise<void> {
  await axios.post(`/users/${userId}/customers`, { customerId });
}

export async function removeUserCustomer(userId: string, customerId: string): Promise<void> {
  await axios.delete(`/users/${userId}/customers/${customerId}`);
}

