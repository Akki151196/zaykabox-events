import { getUncachableGoogleSheetClient, getUncachableGoogleDriveClient } from "./googleSheets";
import fs from "fs";
import path from "path";

const CONFIG_PATH = path.resolve(process.cwd(), ".sheets-config.json");
const CACHE_TTL = process.env.NODE_ENV === "production" ? 5_000 : 30_000;

interface CacheEntry {
  data: Record<string, any>[];
  timestamp: number;
}

const SHEET_COLUMNS: Record<string, string[]> = {
  Cities: ["id", "name", "slug", "active"],
  Packages: ["id", "name", "description", "image", "cityId", "serviceType", "tier", "pricePerPerson", "minGuests", "maxGuests", "isVeg", "occasion", "menuItems", "addOns", "staffCount", "includesDecoration", "priceSlab1", "priceSlab2", "serviceFee", "deliveryFee", "piecesInBox", "active", "createdAt"],
  Orders: ["id", "packageId", "cityId", "customerName", "customerEmail", "customerPhone", "eventDate", "guestCount", "occasion", "serviceType", "specialRequests", "selectedAddOns", "customMenuItems", "selectedComplimentaryDishId", "totalAmount", "estimatedRawCost", "staffCost", "transportCost", "status", "trackingStatus", "createdAt"],
  Payments: ["id", "orderId", "amount", "method", "status", "transactionId", "createdAt"],
  OrderStatusHistory: ["id", "orderId", "status", "note", "createdAt"],
  Customers: ["id", "name", "phone", "email", "address", "createdAt"],
  Testimonials: ["id", "clientName", "eventType", "rating", "quote", "imageUrl", "active", "createdAt"],
  GalleryItems: ["id", "imageUrl", "caption", "eventType", "active", "createdAt"],
  ExtraMenuItems: ["id", "name", "category", "pricePerPerson", "description", "isVeg", "active", "sortOrder", "createdAt"],
  Banners: ["id", "title", "subtitle", "imageUrl", "buttonText", "buttonLink", "active", "sortOrder", "createdAt"],
  PromoBanners: ["id", "title", "subtitle", "imageUrl", "buttonText", "buttonLink", "position", "active", "sortOrder", "createdAt"],
  DailyDish: ["id", "name", "description", "image", "price", "isVeg", "active", "updatedAt"],
  SiteSettings: ["id", "key", "value", "label"],
  ComplimentaryDishes: ["id", "name", "description", "imageUrl", "isActive", "createdAt"],
  PackageComplimentaryDishes: ["id", "packageId", "complimentaryDishId"],
  Companies: ["id", "name", "contactName", "contactPhone", "contactEmail", "monthlyBudget", "employeeCount", "satisfactionAvg", "notes", "active", "createdAt"],
  KitchenInventory: ["id", "itemName", "quantityAvailable", "pricePerPerson", "cuisineType", "prepTimeMinutes", "isVeg", "active", "updatedAt"],
  KitchenOrders: ["id", "orderId", "status", "prepStart", "deliveryTime", "qualityScore", "notes", "createdAt", "updatedAt"],
  ExpenseConfig: ["id", "companyId", "department", "monthlyBudget", "currentSpend", "alertThreshold", "updatedAt"],
  LoyaltyAccounts: ["id", "customerId", "pointsBalance", "tier", "referralCode", "totalOrders", "totalSpend", "createdAt", "updatedAt"],
  LiveEvents: ["id", "orderId", "currentStatus", "catererLocation", "photos", "guestFeedback", "guestRating", "updatedAt"],
  Users: ["id", "username", "password", "email", "firstName", "lastName", "profileImageUrl", "role", "createdAt", "updatedAt"],
  MenuCategories: ["id", "name", "slug", "description", "sortOrder", "active", "createdAt"],
  MenuItems: ["id", "categoryId", "name", "description", "ingredients", "allergens", "dietType", "price", "pricingUnit", "minQuantity", "recommendedPerGuest", "imageUrl", "available", "active", "sortOrder", "createdAt"],
  Tastings: ["id", "customerPhone", "customerName", "customerEmail", "eventType", "tentativeEventDate", "guestCount", "tastingDate", "deliveryMode", "address", "selectedDishes", "tastingFee", "paymentStatus", "status", "feedback", "rating", "creditEligible", "creditAmount", "creditExpiry", "createdAt"],
  TastingCredits: ["id", "customerPhone", "tastingId", "amount", "status", "expiresAt", "usedOrderId", "createdAt"],
  Quotations: ["id", "customerPhone", "customerName", "customerEmail", "eventDate", "guestCount", "occasion", "items", "subtotal", "serviceCharge", "deliveryFee", "tax", "discount", "total", "advanceAmount", "status", "validUntil", "notes", "createdAt"],
  Refunds: ["id", "orderId", "paymentId", "customerPhone", "amount", "refundType", "status", "providerRef", "reason", "createdAt"],
  Coupons: ["id", "code", "description", "discountType", "discountValue", "minOrderValue", "maxDiscount", "usageLimit", "usedCount", "active", "expiresAt", "createdAt"],
  Reviews: ["id", "customerPhone", "customerName", "orderId", "rating", "foodRating", "serviceRating", "comment", "status", "createdAt"],
  Addresses: ["id", "customerPhone", "label", "line1", "line2", "city", "pincode", "isDefault", "createdAt"],
  Notifications: ["id", "audience", "customerPhone", "title", "message", "channel", "isRead", "createdAt"],
  SupportTickets: ["id", "customerPhone", "orderId", "subject", "message", "priority", "status", "createdAt"],
  EventExpenses: ["id", "orderId", "category", "description", "amount", "vendor", "receiptUrl", "status", "createdAt"],
  Suppliers: ["id", "name", "contactName", "phone", "email", "category", "active", "createdAt"],
  Ingredients: ["id", "name", "unit", "stockQuantity", "reorderLevel", "costPerUnit", "supplierId", "active", "createdAt"],
  PurchaseOrders: ["id", "supplierId", "ingredientId", "quantity", "unitCost", "total", "status", "expectedDate", "notes", "createdAt"],
  Staff: ["id", "name", "phone", "role", "dailyRate", "active", "createdAt"],
  Attendance: ["id", "staffId", "date", "status", "checkIn", "checkOut", "notes", "createdAt"],
  Deliveries: ["id", "orderId", "staffId", "status", "scheduledAt", "deliveredAt", "otp", "proofUrl", "notes", "createdAt"],
};

const JSON_COLUMNS = new Set([
  "menuItems", "addOns", "selectedAddOns", "customMenuItems",
  "occasion", "catererLocation", "photos",
  "selectedDishes", "items",
]);

const BOOLEAN_COLUMNS = new Set([
  "active", "isVeg", "includesDecoration", "isActive",
  "available", "creditEligible", "isDefault", "isRead",
]);

const STRING_ID_SHEETS = new Set(["Users"]);

const INT_COLUMNS = new Set([
  "id", "cityId", "packageId", "orderId", "companyId", "customerId",
  "complimentaryDishId", "selectedComplimentaryDishId",
  "pricePerPerson", "minGuests", "maxGuests", "staffCount",
  "priceSlab1", "priceSlab2", "serviceFee", "deliveryFee", "piecesInBox",
  "guestCount", "totalAmount", "estimatedRawCost", "staffCost", "transportCost",
  "amount", "rating", "sortOrder",
  "monthlyBudget", "employeeCount", "satisfactionAvg",
  "quantityAvailable", "prepTimeMinutes", "qualityScore",
  "currentSpend", "alertThreshold",
  "pointsBalance", "totalOrders", "totalSpend",
  "guestRating", "price",
  "categoryId", "minQuantity", "recommendedPerGuest",
  "tastingFee", "creditAmount", "tastingId", "usedOrderId",
  "subtotal", "serviceCharge", "tax", "discount", "advanceAmount",
  "paymentId", "foodRating", "serviceRating",
  "minOrderValue", "maxDiscount", "usageLimit", "usedCount",
  "stockQuantity", "reorderLevel", "costPerUnit", "supplierId",
  "ingredientId", "quantity", "unitCost", "total", "dailyRate",
  "staffId",
]);

class SheetsClient {
  private spreadsheetId: string | null = null;
  private cache = new Map<string, CacheEntry>();
  private maxIds = new Map<string, number>();
  private initialized = false;

  private loadConfig(): string | null {
    if (process.env.SHEETS_SPREADSHEET_ID) {
      return process.env.SHEETS_SPREADSHEET_ID;
    }
    try {
      if (fs.existsSync(CONFIG_PATH)) {
        const cfg = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf-8"));
        return cfg.spreadsheetId || null;
      }
    } catch {}
    return null;
  }

  private saveConfig(spreadsheetId: string) {
    try {
      fs.writeFileSync(CONFIG_PATH, JSON.stringify({ spreadsheetId }, null, 2));
    } catch {
    }
  }

  private async retryWithBackoff<T>(fn: () => Promise<T>, maxRetries = 5): Promise<T> {
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (err: any) {
        const status = err?.code || err?.status || err?.response?.status;
        if (status === 429 && attempt < maxRetries) {
          const delay = Math.min(1000 * Math.pow(2, attempt), 30000);
          console.log(`Rate limited, retrying in ${delay}ms (attempt ${attempt + 1}/${maxRetries})...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        throw err;
      }
    }
    throw new Error("Max retries exceeded");
  }

  async init(): Promise<void> {
    if (this.initialized) return;

    this.spreadsheetId = this.loadConfig();

    if (this.spreadsheetId) {
      try {
        const sheets = await getUncachableGoogleSheetClient();
        await this.retryWithBackoff(() =>
          sheets.spreadsheets.get({ spreadsheetId: this.spreadsheetId! })
        );
      } catch (err: any) {
        const status = err?.code || err?.status || err?.response?.status;
        if (status === 404 || status === 403) {
          console.log("Saved spreadsheet not accessible, creating new one...");
          this.spreadsheetId = null;
        } else {
          throw err;
        }
      }
    }

    if (!this.spreadsheetId) {
      await this.retryWithBackoff(() => this.createSpreadsheet());
    }

    await this.retryWithBackoff(() => this.ensureAllSheets());
    await this.retryWithBackoff(() => this.initMaxIds());
    this.initialized = true;
    console.log(`Google Sheets ready: spreadsheetId=${this.spreadsheetId}`);
  }

  private async createSpreadsheet(): Promise<void> {
    const sheets = await getUncachableGoogleSheetClient();
    const sheetNames = Object.keys(SHEET_COLUMNS);

    const res = await sheets.spreadsheets.create({
      requestBody: {
        properties: { title: "ZaykaBox Data" },
        sheets: sheetNames.map(name => ({
          properties: { title: name },
        })),
      },
    });

    this.spreadsheetId = res.data.spreadsheetId!;
    this.saveConfig(this.spreadsheetId);
    console.log(`Created spreadsheet: ${this.spreadsheetId}`);

    const headerRequests = sheetNames.map(name => ({
      range: `'${name}'!A1`,
      values: [SHEET_COLUMNS[name]],
    }));

    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId: this.spreadsheetId,
      requestBody: {
        valueInputOption: "RAW",
        data: headerRequests,
      },
    });
  }

  private async ensureAllSheets(): Promise<void> {
    const sheets = await getUncachableGoogleSheetClient();
    const spreadsheet = await sheets.spreadsheets.get({
      spreadsheetId: this.spreadsheetId!,
    });

    const existingSheets = new Set(
      spreadsheet.data.sheets?.map(s => s.properties?.title) || []
    );

    const missing = Object.keys(SHEET_COLUMNS).filter(name => !existingSheets.has(name));
    if (missing.length === 0) return;

    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: this.spreadsheetId!,
      requestBody: {
        requests: missing.map(name => ({
          addSheet: { properties: { title: name } },
        })),
      },
    });

    const headerRequests = missing.map(name => ({
      range: `'${name}'!A1`,
      values: [SHEET_COLUMNS[name]],
    }));

    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId: this.spreadsheetId!,
      requestBody: {
        valueInputOption: "RAW",
        data: headerRequests,
      },
    });
  }

  private async initMaxIds(): Promise<void> {
    const sheetNames = Object.keys(SHEET_COLUMNS);
    const sheets = await getUncachableGoogleSheetClient();
    const ranges = sheetNames.map(name => `'${name}'`);

    const res = await sheets.spreadsheets.values.batchGet({
      spreadsheetId: this.spreadsheetId!,
      ranges,
    });

    const valueRanges = res.data.valueRanges || [];
    for (let i = 0; i < sheetNames.length; i++) {
      const sheetName = sheetNames[i];
      const rows = valueRanges[i]?.values || [];
      if (rows.length < 2) {
        this.maxIds.set(sheetName, 0);
        continue;
      }
      const headers = rows[0];
      const data = rows.slice(1).map(row => this.rowToObject(headers, row, sheetName));
      this.cache.set(sheetName, { data, timestamp: Date.now() });

      const maxId = data.reduce((max, row) => {
        const id = typeof row.id === "number" ? row.id : parseInt(row.id, 10);
        return isNaN(id) ? max : Math.max(max, id);
      }, 0);
      this.maxIds.set(sheetName, maxId);
    }
  }

  private nextId(sheetName: string): number {
    const current = this.maxIds.get(sheetName) || 0;
    const next = current + 1;
    this.maxIds.set(sheetName, next);
    return next;
  }

  private serializeValue(key: string, value: any): string {
    if (value === null || value === undefined) return "";
    if (JSON_COLUMNS.has(key)) return JSON.stringify(value);
    if (BOOLEAN_COLUMNS.has(key)) return String(value);
    if (value instanceof Date) return value.toISOString();
    return String(value);
  }

  private deserializeValue(key: string, value: string, sheetName?: string): any {
    if (value === "" || value === undefined || value === null) return null;
    if (JSON_COLUMNS.has(key)) {
      try { return JSON.parse(value); } catch { return null; }
    }
    if (BOOLEAN_COLUMNS.has(key)) return value === "true";
    if (key === "id" && sheetName && STRING_ID_SHEETS.has(sheetName)) {
      return value;
    }
    if (INT_COLUMNS.has(key)) {
      const n = Number(value);
      return isNaN(n) ? null : n;
    }
    return value;
  }

  private rowToObject(headers: string[], values: string[], sheetName?: string): Record<string, any> {
    const obj: Record<string, any> = {};
    for (let i = 0; i < headers.length; i++) {
      obj[headers[i]] = this.deserializeValue(headers[i], values[i] || "", sheetName);
    }
    return obj;
  }

  private objectToRow(headers: string[], data: Record<string, any>): string[] {
    return headers.map(h => this.serializeValue(h, data[h]));
  }

  invalidateCache(sheetName: string): void {
    this.cache.delete(sheetName);
  }

  async getAll(sheetName: string): Promise<Record<string, any>[]> {
    await this.init();
    const cached = this.cache.get(sheetName);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return cached.data;
    }

    const sheets = await getUncachableGoogleSheetClient();
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: this.spreadsheetId!,
      range: `'${sheetName}'`,
    });

    const rows = res.data.values || [];
    if (rows.length < 1) return [];

    const headers = rows[0];
    const data = rows.slice(1).map(row => this.rowToObject(headers, row, sheetName));

    this.cache.set(sheetName, { data, timestamp: Date.now() });
    return data;
  }

  async getById(sheetName: string, id: number | string): Promise<Record<string, any> | undefined> {
    const rows = await this.getAll(sheetName);
    const numId = typeof id === "string" ? id : Number(id);
    return rows.find(r => r.id === numId || String(r.id) === String(numId));
  }

  async findBy(sheetName: string, field: string, value: any): Promise<Record<string, any>[]> {
    const rows = await this.getAll(sheetName);
    return rows.filter(r => String(r[field]) === String(value));
  }

  async findOneBy(sheetName: string, field: string, value: any): Promise<Record<string, any> | undefined> {
    const results = await this.findBy(sheetName, field, value);
    return results[0];
  }

  async append(sheetName: string, data: Record<string, any>, autoId = true): Promise<Record<string, any>> {
    await this.init();
    const headers = SHEET_COLUMNS[sheetName];
    if (!headers) throw new Error(`Unknown sheet: ${sheetName}`);

    if (autoId && !data.id) {
      data.id = this.nextId(sheetName);
    }
    if (!data.createdAt && headers.includes("createdAt")) {
      data.createdAt = new Date().toISOString();
    }

    const row = this.objectToRow(headers, data);
    const sheets = await getUncachableGoogleSheetClient();
    await sheets.spreadsheets.values.append({
      spreadsheetId: this.spreadsheetId!,
      range: `'${sheetName}'!A1`,
      valueInputOption: "RAW",
      requestBody: { values: [row] },
    });

    const newObj = this.rowToObject(headers, row, sheetName);
    const cached = this.cache.get(sheetName);
    if (cached) {
      cached.data = [...cached.data, newObj];
      cached.timestamp = Date.now();
    } else {
      this.cache.set(sheetName, { data: [newObj], timestamp: Date.now() });
    }
    return newObj;
  }

  async update(sheetName: string, id: number | string, data: Record<string, any>): Promise<Record<string, any> | undefined> {
    await this.init();
    const headers = SHEET_COLUMNS[sheetName];
    if (!headers) throw new Error(`Unknown sheet: ${sheetName}`);

    const sheets = await getUncachableGoogleSheetClient();
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: this.spreadsheetId!,
      range: `'${sheetName}'`,
    });

    const rows = res.data.values || [];
    if (rows.length < 2) return undefined;

    const idColIndex = rows[0].indexOf("id");
    if (idColIndex === -1) return undefined;

    let rowIndex = -1;
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][idColIndex]) === String(id)) {
        rowIndex = i;
        break;
      }
    }
    if (rowIndex === -1) return undefined;

    const existing = this.rowToObject(rows[0], rows[rowIndex], sheetName);
    const merged = { ...existing, ...data, id: existing.id };

    const newRow = this.objectToRow(rows[0], merged);
    await sheets.spreadsheets.values.update({
      spreadsheetId: this.spreadsheetId!,
      range: `'${sheetName}'!A${rowIndex + 1}`,
      valueInputOption: "RAW",
      requestBody: { values: [newRow] },
    });

    const updatedObj = this.rowToObject(rows[0], newRow, sheetName);
    const cached = this.cache.get(sheetName);
    if (cached) {
      cached.data = cached.data.map(item =>
        String(item.id) === String(id) ? updatedObj : item
      );
      cached.timestamp = Date.now();
    }
    return updatedObj;
  }

  async remove(sheetName: string, id: number | string): Promise<void> {
    await this.init();
    const sheets = await getUncachableGoogleSheetClient();

    const spreadsheet = await sheets.spreadsheets.get({
      spreadsheetId: this.spreadsheetId!,
    });
    const sheetMeta = spreadsheet.data.sheets?.find(
      s => s.properties?.title === sheetName
    );
    if (!sheetMeta) return;
    const sheetId = sheetMeta.properties?.sheetId;

    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: this.spreadsheetId!,
      range: `'${sheetName}'`,
    });

    const rows = res.data.values || [];
    if (rows.length < 2) return;

    const idColIndex = rows[0].indexOf("id");
    if (idColIndex === -1) return;

    let rowIndex = -1;
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][idColIndex]) === String(id)) {
        rowIndex = i;
        break;
      }
    }
    if (rowIndex === -1) return;

    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: this.spreadsheetId!,
      requestBody: {
        requests: [{
          deleteDimension: {
            range: {
              sheetId,
              dimension: "ROWS",
              startIndex: rowIndex,
              endIndex: rowIndex + 1,
            },
          },
        }],
      },
    });

    const cached = this.cache.get(sheetName);
    if (cached) {
      cached.data = cached.data.filter(item => String(item.id) !== String(id));
      cached.timestamp = Date.now();
    }
  }

  async removeBy(sheetName: string, field: string, value: any): Promise<void> {
    const rows = await this.getAll(sheetName);
    const matches = rows.filter(r => String(r[field]) === String(value));
    for (const match of matches) {
      if (match.id != null) {
        await this.remove(sheetName, match.id);
      }
    }
  }
}

export const sheetsClient = new SheetsClient();
