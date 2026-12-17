interface Env {
  TURNSTILE_SECRET_KEY?: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  DISCORD_WEBHOOK_URL?: string;
}

interface ReportPayload {
  serviceId?: string;
  serviceName?: string;
  issueType?: string;
  details?: string;
  evidenceUrl?: string;
  turnstileToken?: string;
}

const ALLOWED_ISSUE_TYPES = new Set([
  'phone_wrong',
  'whatsapp_wrong',
  'ivr_changed',
  'other',
]);

const ISSUE_LABELS: Record<string, string> = {
  phone_wrong: 'Nomor telepon salah / tidak aktif',
  whatsapp_wrong: 'WhatsApp salah / berubah',
  ivr_changed: 'Menu IVR berubah',
  other: 'Lainnya',
};

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function cleanText(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  return input.trim().slice(0, maxLen);
}

async function verifyTurnstile(secret: string, token: string, ip: string | null): Promise<boolean> {
  const form = new FormData();
  form.append('secret', secret);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);

  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: form,
  });
  if (!res.ok) return false;
  const data = (await res.json()) as { success?: boolean };
  return Boolean(data.success);
}

export async function onRequestPost(context: {
  request: Request;
  env: Env;
}): Promise<Response> {
  const { request, env } = context;

  let payload: ReportPayload;
  try {
    payload = (await request.json()) as ReportPayload;
  } catch {
    return jsonResponse({ error: 'Format permintaan tidak valid.' }, 400);
  }

  const serviceId = cleanText(payload.serviceId, 80);
  const serviceName = cleanText(payload.serviceName, 120);
  const issueType = cleanText(payload.issueType, 40);
  const details = cleanText(payload.details, 600);
  const evidenceUrl = cleanText(payload.evidenceUrl, 300);
  const turnstileToken = cleanText(payload.turnstileToken, 2048);

  if (!serviceId || !serviceName || !ALLOWED_ISSUE_TYPES.has(issueType) || details.length < 8) {
    return jsonResponse(
      { error: 'Lengkapi jenis laporan dan keterangan minimal 8 karakter.' },
      400
    );
  }

  if (evidenceUrl && !evidenceUrl.startsWith('https://')) {
    return jsonResponse({ error: 'Tautan bukti harus diawali https://.' }, 400);
  }

  if (env.TURNSTILE_SECRET_KEY) {
    if (!turnstileToken) {
      return jsonResponse({ error: 'Verifikasi anti-spam belum selesai.' }, 400);
    }
    const clientIp = request.headers.get('CF-Connecting-IP');
    const valid = await verifyTurnstile(env.TURNSTILE_SECRET_KEY, turnstileToken, clientIp);
    if (!valid) {
      return jsonResponse({ error: 'Verifikasi anti-spam gagal. Coba ulangi.' }, 403);
    }
  }

  const lines = [
    `[Laporan hubungi.net] ${serviceName} (${serviceId})`,
    `Jenis: ${ISSUE_LABELS[issueType] ?? issueType}`,
    `Keterangan: ${details}`,
    evidenceUrl ? `Bukti: ${evidenceUrl}` : null,
    `Halaman: https://hubungi.net/${serviceId}`,
  ].filter(Boolean);

  const messageText = lines.join('\n');
  const deliveries: Promise<Response>[] = [];

  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    deliveries.push(
      fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text: messageText,
          disable_web_page_preview: true,
        }),
      })
    );
  }

  if (env.DISCORD_WEBHOOK_URL) {
    deliveries.push(
      fetch(env.DISCORD_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: messageText }),
      })
    );
  }

  if (deliveries.length === 0) {
    return jsonResponse(
      { error: 'Kanal penerima laporan belum dikonfigurasi di server.' },
      503
    );
  }

  const results = await Promise.all(deliveries);
  const anyOk = results.some((r) => r.ok);
  if (!anyOk) {
    return jsonResponse({ error: 'Gagal meneruskan laporan. Coba beberapa saat lagi.' }, 502);
  }

  return jsonResponse({ ok: true });
}
