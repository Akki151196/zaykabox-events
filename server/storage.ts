import { db } from "./db";
import { cities, packages, orders, payments } from "../shared/schema";
import type { City, InsertCity, Package, InsertPackage, Order, InsertOrder, Payment, InsertPayment } from "../shared/schema";
import { eq, desc, sql, count, and } from "drizzle-orm";

export const storage = {
  async getCities(): Promise<City[]> {
    return db.select().from(cities);
  },
  async getActiveCities(): Promise<City[]> {
    return db.select().from(cities).where(eq(cities.active, true));
  },
  async getCity(id: number): Promise<City | undefined> {
    const [city] = await db.select().from(cities).where(eq(cities.id, id));
    return city;
  },
  async createCity(data: InsertCity): Promise<City> {
    const [city] = await db.insert(cities).values(data).returning();
    return city;
  },
  async updateCity(id: number, data: Partial<InsertCity>): Promise<City | undefined> {
    const [city] = await db.update(cities).set(data).where(eq(cities.id, id)).returning();
    return city;
  },
  async deleteCity(id: number): Promise<void> {
    await db.delete(cities).where(eq(cities.id, id));
  },

  async getPackages(): Promise<Package[]> {
    return db.select().from(packages);
  },
  async getActivePackages(): Promise<Package[]> {
    const activeCityIds = await db.select({ id: cities.id }).from(cities).where(eq(cities.active, true));
    const activeCityIdSet = new Set(activeCityIds.map(c => c.id));
    const allActive = await db.select().from(packages).where(eq(packages.active, true));
    return allActive.filter(p => !p.cityId || activeCityIdSet.has(p.cityId));
  },
  async getPackage(id: number): Promise<Package | undefined> {
    const [pkg] = await db.select().from(packages).where(eq(packages.id, id));
    return pkg;
  },
  async createPackage(data: InsertPackage): Promise<Package> {
    const [pkg] = await db.insert(packages).values(data).returning();
    return pkg;
  },
  async updatePackage(id: number, data: Partial<InsertPackage>): Promise<Package | undefined> {
    const [pkg] = await db.update(packages).set(data).where(eq(packages.id, id)).returning();
    return pkg;
  },
  async deletePackage(id: number): Promise<void> {
    await db.delete(packages).where(eq(packages.id, id));
  },

  async getOrders(): Promise<Order[]> {
    return db.select().from(orders);
  },
  async getOrder(id: number): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  },
  async createOrder(data: InsertOrder): Promise<Order> {
    const [order] = await db.insert(orders).values(data).returning();
    return order;
  },
  async updateOrder(id: number, data: Partial<InsertOrder>): Promise<Order | undefined> {
    const [order] = await db.update(orders).set(data).where(eq(orders.id, id)).returning();
    return order;
  },

  async getPayments(): Promise<Payment[]> {
    return db.select().from(payments);
  },
  async getPayment(id: number): Promise<Payment | undefined> {
    const [payment] = await db.select().from(payments).where(eq(payments.id, id));
    return payment;
  },
  async createPayment(data: InsertPayment): Promise<Payment> {
    const [payment] = await db.insert(payments).values(data).returning();
    return payment;
  },
  async updatePayment(id: number, data: Partial<InsertPayment>): Promise<Payment | undefined> {
    const [payment] = await db.update(payments).set(data).where(eq(payments.id, id)).returning();
    return payment;
  },

  async getStats() {
    const allOrders = await db.select().from(orders);
    const allPackages = await db.select().from(packages);
    const allCities = await db.select().from(cities);
    const allPayments = await db.select().from(payments);

    const totalRevenue = allOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const completedPayments = allPayments.filter(p => p.status === "completed");
    const collectedRevenue = completedPayments.reduce((sum, p) => sum + (p.amount || 0), 0);

    const statusBreakdown: Record<string, number> = {};
    allOrders.forEach(o => {
      statusBreakdown[o.status] = (statusBreakdown[o.status] || 0) + 1;
    });

    const packageOrderCounts: Record<number, number> = {};
    allOrders.forEach(o => {
      if (o.packageId) packageOrderCounts[o.packageId] = (packageOrderCounts[o.packageId] || 0) + 1;
    });

    const popularPackages = allPackages
      .map(p => ({ ...p, orderCount: packageOrderCounts[p.id] || 0 }))
      .sort((a, b) => b.orderCount - a.orderCount)
      .slice(0, 5);

    const monthlyRevenue: Record<string, number> = {};
    allOrders.forEach(o => {
      if (o.createdAt) {
        const month = new Date(o.createdAt).toISOString().slice(0, 7);
        monthlyRevenue[month] = (monthlyRevenue[month] || 0) + (o.totalAmount || 0);
      }
    });

    const recentOrders = [...allOrders]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);

    const now = new Date();
    const overdueOrders = allOrders.filter(o => {
      if (o.status === "delivered" || o.status === "cancelled") return false;
      const eventDate = new Date(o.eventDate);
      return eventDate < now && o.status !== "delivered";
    });

    return {
      totalOrders: allOrders.length,
      totalPackages: allPackages.length,
      totalLocations: allCities.length,
      totalPayments: allPayments.length,
      totalRevenue,
      collectedRevenue,
      pendingRevenue: totalRevenue - collectedRevenue,
      statusBreakdown,
      popularPackages,
      monthlyRevenue,
      recentOrders,
      overdueOrders: overdueOrders.length,
      overdueOrdersList: overdueOrders,
    };
  },
};
