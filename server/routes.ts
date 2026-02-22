import { Router, type Request, type Response } from "express";
import { storage } from "./storage";

export const router = Router();

router.get("/api/cities", async (_req: Request, res: Response) => {
  const data = await storage.getCities();
  res.json(data);
});

router.post("/api/cities", async (req: Request, res: Response) => {
  try {
    const city = await storage.createCity(req.body);
    res.status(201).json(city);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

router.patch("/api/cities/:id", async (req: Request, res: Response) => {
  const city = await storage.updateCity(Number(req.params.id), req.body);
  if (!city) return res.status(404).json({ error: "Not found" });
  res.json(city);
});

router.delete("/api/cities/:id", async (req: Request, res: Response) => {
  await storage.deleteCity(Number(req.params.id));
  res.status(204).end();
});

router.get("/api/packages", async (_req: Request, res: Response) => {
  const data = await storage.getPackages();
  res.json(data);
});

router.get("/api/packages/:id", async (req: Request, res: Response) => {
  const pkg = await storage.getPackage(Number(req.params.id));
  if (!pkg) return res.status(404).json({ error: "Not found" });
  res.json(pkg);
});

router.post("/api/packages", async (req: Request, res: Response) => {
  try {
    const pkg = await storage.createPackage(req.body);
    res.status(201).json(pkg);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

router.patch("/api/packages/:id", async (req: Request, res: Response) => {
  const pkg = await storage.updatePackage(Number(req.params.id), req.body);
  if (!pkg) return res.status(404).json({ error: "Not found" });
  res.json(pkg);
});

router.delete("/api/packages/:id", async (req: Request, res: Response) => {
  await storage.deletePackage(Number(req.params.id));
  res.status(204).end();
});

router.get("/api/orders", async (_req: Request, res: Response) => {
  const data = await storage.getOrders();
  res.json(data);
});

router.get("/api/orders/:id", async (req: Request, res: Response) => {
  const order = await storage.getOrder(Number(req.params.id));
  if (!order) return res.status(404).json({ error: "Not found" });
  res.json(order);
});

router.post("/api/orders", async (req: Request, res: Response) => {
  try {
    const order = await storage.createOrder(req.body);
    res.status(201).json(order);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

router.patch("/api/orders/:id", async (req: Request, res: Response) => {
  const order = await storage.updateOrder(Number(req.params.id), req.body);
  if (!order) return res.status(404).json({ error: "Not found" });
  res.json(order);
});

router.get("/api/payments", async (_req: Request, res: Response) => {
  const data = await storage.getPayments();
  res.json(data);
});

router.post("/api/payments", async (req: Request, res: Response) => {
  try {
    const payment = await storage.createPayment(req.body);
    res.status(201).json(payment);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

router.patch("/api/payments/:id", async (req: Request, res: Response) => {
  const payment = await storage.updatePayment(Number(req.params.id), req.body);
  if (!payment) return res.status(404).json({ error: "Not found" });
  res.json(payment);
});
