export type EmailProvider = 'resend' | 'brevo' | 'sendgrid';

const EMAIL_TIMEOUT_MS = 8000;

export function isValidEmailAddress(raw?: string | null): boolean {
  if (!raw || typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (trimmed.length < 5 || trimmed.length > 160) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function getEmailProviderName(): EmailProvider | null {
  const from = (process.env.EMAIL_FROM || '').trim();
  if (!from) return null;
  if ((process.env.RESEND_API_KEY || '').trim()) return 'resend';
  if ((process.env.BREVO_API_KEY || '').trim()) return 'brevo';
  if ((process.env.SENDGRID_API_KEY || '').trim()) return 'sendgrid';
  return null;
}

export function isEmailConfigured(): boolean {
  return getEmailProviderName() !== null;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function parseFromHeader(rawFrom: string): { email: string; name?: string } {
  const trimmed = rawFrom.trim();
  const match = trimmed.match(/^(.+?)\s*<([^<>]+)>$/);
  if (match) {
    return { name: match[1].trim().replace(/^["']|["']$/g, ''), email: match[2].trim() };
  }
  return { email: trimmed };
}

export async function sendRecoveryEmail(params: {
  to: string;
  otp: string;
  appName?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const provider = getEmailProviderName();
  const rawFrom = (process.env.EMAIL_FROM || '').trim();
  if (!provider || !rawFrom) {
    return { ok: false, error: 'Email recovery is not configured on this server.' };
  }

  const toEmail = params.to.trim();
  if (!isValidEmailAddress(toEmail)) {
    return { ok: false, error: 'Invalid recipient email address.' };
  }

  const appName = params.appName || 'Ethio-Escrow';
  const safeOtp = escapeHtml(params.otp);
  const safeAppName = escapeHtml(appName);
  const subject = `${appName} — Your 6-digit account recovery code`;
  const textBody = [
    `Your ${appName} account recovery code is: ${params.otp}`,
    '',
    'This code expires in 10 minutes and can only be used once.',
    'If you did not ask to reset your password, ignore this email — your account stays safe.',
    'Never share this code with anyone, including support.',
  ].join('\n');

  const htmlBody = `<!doctype html>
<html>
  <body style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f8fafc;color:#0f172a;padding:24px;margin:0;">
    <div style="max-width:480px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:28px;">
      <h1 style="font-size:18px;margin:0 0 8px;color:#047857;">${safeAppName} Account Recovery</h1>
      <p style="font-size:14px;line-height:1.5;color:#334155;margin:0 0 18px;">
        Enter this 6-digit code in the app to reset your password and sign back in:
      </p>
      <div style="background:#f1f5f9;border-radius:10px;padding:14px 18px;text-align:center;font-family:ui-monospace,SFMono-Regular,monospace;font-size:28px;font-weight:700;letter-spacing:6px;color:#0f172a;">
        ${safeOtp}
      </div>
      <p style="font-size:12px;line-height:1.5;color:#64748b;margin:18px 0 0;">
        This code expires in <strong>10 minutes</strong> and works only once.<br/>
        If you did not request this, you can safely ignore this email. Never share this code with anyone.
      </p>
    </div>
  </body>
</html>`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), EMAIL_TIMEOUT_MS);

  try {
    let response: Response;
    if (provider === 'resend') {
      response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY!.trim()}`,
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          from: rawFrom,
          to: [toEmail],
          subject,
          text: textBody,
          html: htmlBody,
        }),
      });
    } else if (provider === 'brevo') {
      const parsedFrom = parseFromHeader(rawFrom);
      response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': process.env.BREVO_API_KEY!.trim(),
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          sender: parsedFrom.name
            ? { name: parsedFrom.name, email: parsedFrom.email }
            : { email: parsedFrom.email },
          to: [{ email: toEmail }],
          subject,
          textContent: textBody,
          htmlContent: htmlBody,
        }),
      });
    } else {
      const parsedFrom = parseFromHeader(rawFrom);
      response = await fetch('https://api.sendgrid.com/v3/mail/send', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.SENDGRID_API_KEY!.trim()}`,
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          personalizations: [{ to: [{ email: toEmail }] }],
          from: parsedFrom.name
            ? { name: parsedFrom.name, email: parsedFrom.email }
            : { email: parsedFrom.email },
          subject,
          content: [
            { type: 'text/plain', value: textBody },
            { type: 'text/html', value: htmlBody },
          ],
        }),
      });
    }

    if (!response.ok) {
      return { ok: false, error: `Email provider rejected request (HTTP ${response.status}).` };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error && err.name === 'AbortError'
        ? 'Email delivery timed out.'
        : 'Could not reach email provider.',
    };
  } finally {
    clearTimeout(timer);
  }
}
