import nodemailer, { type Transporter } from "nodemailer";

function env(name: string): string {
  return (process.env[name] || "").trim();
}

function smtpPort(): number {
  const parsed = Number(env("SMTP_PORT"));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 465;
}

export function isMailConfigured(): boolean {
  return Boolean(env("SMTP_HOST") && env("SMTP_USER") && env("SMTP_PASS") && (env("MAIL_FROM") || env("SMTP_USER")));
}

function mailFrom(): string {
  const address = env("MAIL_FROM") || env("SMTP_USER");
  const name = env("MAIL_FROM_NAME") || "ZaykaBox";
  return `${name} <${address}>`;
}

function siteUrl(): string {
  return (env("PUBLIC_SITE_URL") || "https://www.zaykabox.com").replace(/\/+$/, "");
}

let cached: Transporter | null = null;

function transport(): Transporter {
  if (cached) return cached;
  const port = smtpPort();
  cached = nodemailer.createTransport({
    host: env("SMTP_HOST"),
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    auth: { user: env("SMTP_USER"), pass: env("SMTP_PASS") },
    connectionTimeout: 12_000,
    greetingTimeout: 12_000,
    socketTimeout: 20_000,
  });
  return cached;
}

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function money(value: unknown): string {
  return Number(value || 0).toLocaleString("en-IN");
}

function formatDate(value: unknown): string {
  const raw = String(value || "");
  const date = raw ? new Date(raw) : null;
  if (!date || Number.isNaN(date.getTime())) return raw || "To be confirmed";
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

export interface OrderNotificationOrder {
  id: number;
  customerName?: string | null;
  customerEmail?: string | null;
  customerPhone?: string | null;
  eventDate?: string | null;
  guestCount?: number | null;
  occasion?: string | null;
  serviceType?: string | null;
  specialRequests?: string | null;
  selectedAddOns?: unknown;
  customMenuItems?: unknown;
  totalAmount?: number | null;
  createdAt?: Date | string | null;
}

function menuLines(order: OrderNotificationOrder): string[] {
  const items = Array.isArray(order.customMenuItems) ? order.customMenuItems : [];
  return items.map((item: any) => {
    const name = String(item?.name || "Dish");
    const quantity = Number(item?.quantity) || 1;
    const unit = String(item?.pricingUnit || "");
    const perPerson = unit === "per-person" || unit === "per-plate";
    return `${name}${perPerson ? "" : ` × ${quantity}`}`;
  });
}

function buildCustomerEmail(order: OrderNotificationOrder) {
  const name = order.customerName || "there";
  const lines = menuLines(order);
  const advance = Math.round(Number(order.totalAmount || 0) * 0.3);
  const trackingUrl = `${siteUrl()}/track-order?id=${order.id}`;

  const dishList = lines.length
    ? `<ul style="margin:8px 0 0;padding-left:20px;color:#3f3f46;">${lines
        .map((line) => `<li style="margin:2px 0;">${escapeHtml(line)}</li>`)
        .join("")}</ul>`
    : "";

  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;background:#fdf8f3;padding:24px;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #f0e2d2;border-radius:12px;overflow:hidden;">
      <div style="background:#b91c1c;color:#ffffff;padding:18px 24px;">
        <div style="font-size:20px;font-weight:bold;letter-spacing:0.5px;">ZaykaBox</div>
        <div style="font-size:12px;opacity:0.9;">Har Occasion Ka Perfect Taste</div>
      </div>
      <div style="padding:24px;color:#27272a;">
        <h1 style="font-size:20px;margin:0 0 8px;">Booking confirmed</h1>
        <p style="margin:0 0 16px;">Hi ${escapeHtml(name)}, thank you for booking with ZaykaBox. Your order <strong>#${order.id}</strong> has been received.</p>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr><td style="padding:6px 0;color:#71717a;">Event date</td><td style="padding:6px 0;text-align:right;font-weight:bold;">${escapeHtml(formatDate(order.eventDate))}</td></tr>
          <tr><td style="padding:6px 0;color:#71717a;">Guests</td><td style="padding:6px 0;text-align:right;font-weight:bold;">${escapeHtml(order.guestCount || 0)}</td></tr>
          <tr><td style="padding:6px 0;color:#71717a;">Occasion</td><td style="padding:6px 0;text-align:right;font-weight:bold;">${escapeHtml(order.occasion || "Event")}</td></tr>
          <tr><td style="padding:6px 0;color:#71717a;">Order total</td><td style="padding:6px 0;text-align:right;font-weight:bold;">₹${money(order.totalAmount)}</td></tr>
          <tr><td style="padding:6px 0;color:#71717a;">Advance (30%)</td><td style="padding:6px 0;text-align:right;font-weight:bold;color:#b91c1c;">₹${money(advance)}</td></tr>
        </table>
        ${dishList ? `<div style="margin-top:18px;"><div style="font-size:13px;font-weight:bold;color:#71717a;text-transform:uppercase;letter-spacing:0.5px;">Your menu</div>${dishList}</div>` : ""}
        ${order.specialRequests ? `<div style="margin-top:18px;font-size:13px;color:#71717a;">Notes: ${escapeHtml(order.specialRequests)}</div>` : ""}
        <div style="margin-top:24px;text-align:center;">
          <a href="${escapeHtml(trackingUrl)}" style="display:inline-block;background:#b91c1c;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:8px;font-weight:bold;">Track your order</a>
        </div>
        <p style="margin:20px 0 0;font-size:12px;color:#71717a;">Our team will call you within 24 hours to confirm the menu and delivery details. If anything changes, reply to this email or call us.</p>
      </div>
    </div>
  </div>`;

  const text = [
    `Booking confirmed - ZaykaBox order #${order.id}`,
    `Hi ${name}, thank you for booking with ZaykaBox.`,
    `Event date: ${formatDate(order.eventDate)}`,
    `Guests: ${order.guestCount || 0}`,
    `Occasion: ${order.occasion || "Event"}`,
    `Order total: Rs.${money(order.totalAmount)}`,
    `Advance (30%): Rs.${money(advance)}`,
    lines.length ? `Menu: ${lines.join(", ")}` : "",
    order.specialRequests ? `Notes: ${order.specialRequests}` : "",
    `Track your order: ${trackingUrl}`,
  ]
    .filter(Boolean)
    .join("\n");

  return {
    subject: `Booking confirmed – ZaykaBox order #${order.id}`,
    html,
    text,
  };
}

function buildAdminEmail(order: OrderNotificationOrder) {
  const lines = menuLines(order);
  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;color:#27272a;">
    <h2 style="margin:0 0 12px;">New booking #${order.id}</h2>
    <table style="border-collapse:collapse;font-size:14px;">
      <tr><td style="padding:4px 12px 4px 0;color:#71717a;">Customer</td><td>${escapeHtml(order.customerName || "—")}</td></tr>
      <tr><td style="padding:4px 12px 4px 0;color:#71717a;">Phone</td><td>${escapeHtml(order.customerPhone || "—")}</td></tr>
      <tr><td style="padding:4px 12px 4px 0;color:#71717a;">Email</td><td>${escapeHtml(order.customerEmail || "—")}</td></tr>
      <tr><td style="padding:4px 12px 4px 0;color:#71717a;">Event date</td><td>${escapeHtml(formatDate(order.eventDate))}</td></tr>
      <tr><td style="padding:4px 12px 4px 0;color:#71717a;">Guests</td><td>${escapeHtml(order.guestCount || 0)}</td></tr>
      <tr><td style="padding:4px 12px 4px 0;color:#71717a;">Occasion</td><td>${escapeHtml(order.occasion || "—")}</td></tr>
      <tr><td style="padding:4px 12px 4px 0;color:#71717a;">Total</td><td>Rs.${money(order.totalAmount)}</td></tr>
    </table>
    ${lines.length ? `<p style="margin:12px 0 4px;"><strong>Menu</strong></p><ul>${lines.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul>` : ""}
    ${order.specialRequests ? `<p style="margin:12px 0 4px;"><strong>Notes</strong></p><p>${escapeHtml(order.specialRequests)}</p>` : ""}
  </div>`;

  return {
    subject: `New booking #${order.id} – ${order.customerName || "Customer"}`,
    html,
    text: `New booking #${order.id}\nCustomer: ${order.customerName || "—"}\nPhone: ${order.customerPhone || "—"}\nEmail: ${order.customerEmail || "—"}\nEvent: ${formatDate(order.eventDate)}\nGuests: ${order.guestCount || 0}\nTotal: Rs.${money(order.totalAmount)}\nMenu: ${lines.join(", ") || "—"}\nNotes: ${order.specialRequests || "—"}`,
  };
}

export async function sendOrderConfirmationEmails(order: OrderNotificationOrder): Promise<boolean> {
  if (!isMailConfigured()) return false;
  const mailer = transport();
  const from = mailFrom();
  const customerEmail = (order.customerEmail || "").trim();

  if (customerEmail) {
    const message = buildCustomerEmail(order);
    await mailer.sendMail({ from, to: customerEmail, ...message });
  }

  const adminEmail = env("ADMIN_ORDER_EMAIL");
  if (adminEmail) {
    const message = buildAdminEmail(order);
    await mailer.sendMail({ from, to: adminEmail, ...message });
  }

  return true;
}

export function queueOrderConfirmation(order: OrderNotificationOrder): void {
  if (!isMailConfigured()) return;
  void sendOrderConfirmationEmails(order).catch((error: any) => {
    console.error("Order confirmation email failed:", error?.code || error?.name || "send error");
  });
}
