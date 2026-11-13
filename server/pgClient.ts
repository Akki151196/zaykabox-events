import "dotenv/config";
import { and, asc, eq, getTableColumns, getTableName, isNull, isTable, sql } from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import * as schema from "../shared/schema";
import { users } from "../shared/models/auth";
import { db } from "./db";

type AnyRow = Record<string, any>;

function toTableName(sheetName: string): string {
  return sheetName
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .toLowerCase();
}

const registry = new Map<string, PgTable>();
for (const value of [...Object.values(schema), users]) {
  if (isTable(value)) {
    registry.set(getTableName(value as PgTable), value as PgTable);
  }
}

function getTable(sheetName: string): PgTable {
  const table = registry.get(toTableName(sheetName));
  if (!table) throw new Error(`Unknown sheet: ${sheetName}`);
  return table;
}

function getColumns(table: PgTable): Record<string, PgColumn> {
  return getTableColumns(table) as unknown as Record<string, PgColumn>;
}

function coerceValue(column: PgColumn, value: any): any {
  if (value === undefined || value === null) return value;
  switch (column.dataType) {
    case "number":
      return typeof value === "number" ? value : Number(value);
    case "bigint":
      return typeof value === "number" ? value : Number(value);
    case "boolean":
      return typeof value === "boolean" ? value : value === "true" || value === 1 || value === "1";
    case "date":
      return value instanceof Date ? value : new Date(value);
    case "json":
      if (typeof value === "string") {
        const trimmed = value.trim();
        if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
          try { return JSON.parse(trimmed); } catch { return value; }
        }
      }
      return value;
    default:
      return value;
  }
}

function keyFor(columns: Record<string, PgColumn>, field: string): string | undefined {
  if (columns[field]) return field;
  return Object.keys(columns).find((key) => columns[key].name === field);
}

class PgClient {
  private ready = false;

  async init(): Promise<void> {
    if (this.ready) return;
    await db.execute(sql`select 1`);
    this.ready = true;
  }

  invalidateCache(_sheetName?: string): void {
  }

  async getAll(sheetName: string): Promise<AnyRow[]> {
    await this.init();
    const table = getTable(sheetName);
    const columns = getColumns(table);
    const idColumn = columns.id;
    const deletedAt = columns.deletedAt;
    const base = db.select().from(table);
    if (idColumn) {
      const rows = deletedAt
        ? await base.where(isNull(deletedAt)).orderBy(asc(idColumn))
        : await base.orderBy(asc(idColumn));
      return rows as AnyRow[];
    }
    const rows = deletedAt ? await base.where(isNull(deletedAt)) : await base;
    return rows as AnyRow[];
  }

  async getById(sheetName: string, id: number | string): Promise<AnyRow | undefined> {
    const table = getTable(sheetName);
    const columns = getColumns(table);
    const idColumn = columns.id;
    if (!idColumn) return undefined;
    const deletedAt = columns.deletedAt;
    const match = eq(idColumn, coerceValue(idColumn, id));
    const [row] = await db
      .select()
      .from(table)
      .where(deletedAt ? and(match, isNull(deletedAt)) : match)
      .limit(1);
    return row as AnyRow | undefined;
  }

  async findBy(sheetName: string, field: string, value: any): Promise<AnyRow[]> {
    const table = getTable(sheetName);
    const columns = getColumns(table);
    const key = keyFor(columns, field);
    if (!key) return [];
    const column = columns[key];
    const deletedAt = columns.deletedAt;
    const match = eq(column, coerceValue(column, value));
    return (await db
      .select()
      .from(table)
      .where(deletedAt ? and(match, isNull(deletedAt)) : match)) as AnyRow[];
  }

  async findOneBy(sheetName: string, field: string, value: any): Promise<AnyRow | undefined> {
    const results = await this.findBy(sheetName, field, value);
    return results[0];
  }

  async append(sheetName: string, data: AnyRow, autoId = true): Promise<AnyRow> {
    await this.init();
    const table = getTable(sheetName);
    const columns = getColumns(table);
    const values: AnyRow = {};

    for (const [key, column] of Object.entries(columns)) {
      if (key === "id" && autoId && data.id == null) continue;
      if (data[key] !== undefined) values[key] = coerceValue(column, data[key]);
    }
    if (values.createdAt === undefined && columns.createdAt && data.createdAt === undefined) {
      values.createdAt = new Date();
    }

    const [row] = await db.insert(table).values(values).returning();
    return row as AnyRow;
  }

  async update(sheetName: string, id: number | string, data: AnyRow): Promise<AnyRow | undefined> {
    await this.init();
    const table = getTable(sheetName);
    const columns = getColumns(table);
    const idColumn = columns.id;
    if (!idColumn) return undefined;

    const values: AnyRow = {};
    for (const [key, column] of Object.entries(columns)) {
      if (key === "id") continue;
      if (data[key] !== undefined) values[key] = coerceValue(column, data[key]);
    }
    if (Object.keys(values).length === 0) {
      return this.getById(sheetName, id);
    }

    const [row] = await db
      .update(table)
      .set(values)
      .where(eq(idColumn, coerceValue(idColumn, id)))
      .returning();
    return row as AnyRow | undefined;
  }

  async remove(sheetName: string, id: number | string): Promise<void> {
    await this.init();
    const table = getTable(sheetName);
    const columns = getColumns(table);
    const idColumn = columns.id;
    if (!idColumn) return;
    const deletedAt = columns.deletedAt;
    if (deletedAt) {
      const values: AnyRow = { deletedAt: new Date() };
      await db.update(table).set(values).where(eq(idColumn, coerceValue(idColumn, id)));
      return;
    }
    await db.delete(table).where(eq(idColumn, coerceValue(idColumn, id)));
  }

  async removeBy(sheetName: string, field: string, value: any): Promise<void> {
    await this.init();
    const table = getTable(sheetName);
    const columns = getColumns(table);
    const key = keyFor(columns, field);
    if (!key) return;
    const column = columns[key];
    await db.delete(table).where(eq(column, coerceValue(column, value)));
  }
}

export const pgClient = new PgClient();
