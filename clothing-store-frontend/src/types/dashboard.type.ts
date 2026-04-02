// src/types/dashboard.type.ts

export interface ChartData {
  date: string;
  revenue: number;
}

export interface TopProduct {
  productId: number;
  productName: string;
  totalSold: number;
}

export interface RecentOrder {
  orderCode: string;
  customerName: string;
  totalAmount: number;
  status: string;
  createdAt: string;
}

export interface DashboardResponse {
  revenueToday: number;
  revenueThisMonth: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  revenueChart: ChartData[];
  topProducts: TopProduct[];
  recentOrders: RecentOrder[];
}
