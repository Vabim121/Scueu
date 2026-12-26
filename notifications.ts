export type NotificationStatus = { telegram: "sent" | "failed" | "not_configured"; crm: "sent" | "failed" | "not_configured" };

export async function notifyIntegrations(message: string, payload: unknown): Promise<NotificationStatus> {
  const status: NotificationStatus = { telegram: "not_configured", crm: "not_configured" };
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  const jobs: Promise<void>[] = [];

  if (token && chatId) {
    jobs.push((async () => {
      try {
        const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: chatId, text: message }), signal: AbortSignal.timeout(8000),
        });
        status.telegram = response.ok ? "sent" : "failed";
      } catch { status.telegram = "failed"; }
    })());
  }

  const webhook = process.env.CRM_WEBHOOK_URL;
  if (webhook) {
    jobs.push((async () => {
      try {
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (process.env.CRM_WEBHOOK_SECRET) headers.Authorization = `Bearer ${process.env.CRM_WEBHOOK_SECRET}`;
        const response = await fetch(webhook, { method: "POST", headers, body: JSON.stringify(payload), signal: AbortSignal.timeout(8000) });
        status.crm = response.ok ? "sent" : "failed";
      } catch { status.crm = "failed"; }
    })());
  }
  await Promise.all(jobs);
  return status;
}

export function orderNumber(prefix: "CL" | "OPT") {
  const date = new Date();
  const stamp = `${String(date.getFullYear()).slice(-2)}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
  return `${prefix}-${stamp}-${crypto.randomUUID().slice(0, 5).toUpperCase()}`;
}
