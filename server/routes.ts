import type { Express, Request, Response } from "express";
import { storage } from "./storage";
import { isAuthenticated } from "./replit_integrations/auth";

export function registerRoutes(app: Express) {
  app.get("/api/public/cities", async (_req: Request, res: Response) => {
    const data = await storage.getActiveCities();
    res.json(data);
  });

  app.get("/api/public/packages", async (_req: Request, res: Response) => {
    const data = await storage.getActivePackages();
    res.json(data);
  });

  app.get("/api/public/packages/:id", async (req: Request, res: Response) => {
    const pkg = await storage.getPackage(Number(req.params.id));
    if (!pkg || !pkg.active) return res.status(404).json({ error: "Not found" });
    if (pkg.cityId) {
      const city = await storage.getCity(pkg.cityId);
      if (!city || !city.active) return res.status(404).json({ error: "Not found" });
    }
    res.json(pkg);
  });

  app.get("/api/cities", async (_req: Request, res: Response) => {
    const data = await storage.getCities();
    res.json(data);
  });

  app.post("/api/cities", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const city = await storage.createCity(req.body);
      res.status(201).json(city);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.patch("/api/cities/:id", isAuthenticated, async (req: Request, res: Response) => {
    const city = await storage.updateCity(Number(req.params.id), req.body);
    if (!city) return res.status(404).json({ error: "Not found" });
    res.json(city);
  });

  app.delete("/api/cities/:id", isAuthenticated, async (req: Request, res: Response) => {
    await storage.deleteCity(Number(req.params.id));
    res.status(204).end();
  });

  app.get("/api/packages", async (_req: Request, res: Response) => {
    const data = await storage.getPackages();
    res.json(data);
  });

  app.get("/api/packages/:id", async (req: Request, res: Response) => {
    const pkg = await storage.getPackage(Number(req.params.id));
    if (!pkg) return res.status(404).json({ error: "Not found" });
    res.json(pkg);
  });

  app.post("/api/packages", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const pkg = await storage.createPackage(req.body);
      res.status(201).json(pkg);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.patch("/api/packages/:id", isAuthenticated, async (req: Request, res: Response) => {
    const pkg = await storage.updatePackage(Number(req.params.id), req.body);
    if (!pkg) return res.status(404).json({ error: "Not found" });
    res.json(pkg);
  });

  app.delete("/api/packages/:id", isAuthenticated, async (req: Request, res: Response) => {
    await storage.deletePackage(Number(req.params.id));
    res.status(204).end();
  });

  app.get("/api/orders", isAuthenticated, async (_req: Request, res: Response) => {
    const data = await storage.getOrders();
    res.json(data);
  });

  app.get("/api/orders/:id", isAuthenticated, async (req: Request, res: Response) => {
    const order = await storage.getOrder(Number(req.params.id));
    if (!order) return res.status(404).json({ error: "Not found" });
    res.json(order);
  });

  app.post("/api/orders", async (req: Request, res: Response) => {
    try {
      const order = await storage.createOrder(req.body);
      res.status(201).json(order);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.patch("/api/orders/:id", isAuthenticated, async (req: Request, res: Response) => {
    const order = await storage.updateOrder(Number(req.params.id), req.body);
    if (!order) return res.status(404).json({ error: "Not found" });
    res.json(order);
  });

  app.get("/api/payments", isAuthenticated, async (_req: Request, res: Response) => {
    const data = await storage.getPayments();
    res.json(data);
  });

  app.post("/api/payments", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const payment = await storage.createPayment(req.body);
      res.status(201).json(payment);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.patch("/api/payments/:id", isAuthenticated, async (req: Request, res: Response) => {
    const payment = await storage.updatePayment(Number(req.params.id), req.body);
    if (!payment) return res.status(404).json({ error: "Not found" });
    res.json(payment);
  });

  app.get("/api/stats", isAuthenticated, async (_req: Request, res: Response) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/export/orders", isAuthenticated, async (_req: Request, res: Response) => {
    const data = await storage.getOrders();
    const header = "ID,Customer Name,Email,Phone,Event Date,Guests,Occasion,Service Type,Amount,Status,Created At\n";
    const rows = data.map(o =>
      `${o.id},"${o.customerName}","${o.customerEmail}","${o.customerPhone}","${o.eventDate}",${o.guestCount},"${o.occasion || ""}","${o.serviceType || ""}",${o.totalAmount},"${o.status}","${o.createdAt}"`
    ).join("\n");
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=orders.csv");
    res.send(header + rows);
  });

  app.get("/api/export/payments", isAuthenticated, async (_req: Request, res: Response) => {
    const data = await storage.getPayments();
    const header = "ID,Order ID,Amount,Method,Status,Transaction ID,Created At\n";
    const rows = data.map(p =>
      `${p.id},${p.orderId},${p.amount},"${p.method}","${p.status}","${p.transactionId || ""}","${p.createdAt}"`
    ).join("\n");
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=payments.csv");
    res.send(header + rows);
  });
}
