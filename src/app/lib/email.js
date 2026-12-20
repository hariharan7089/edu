import { transporter, mailOption } from "@/app/components/mailcomponent/nodemailer";
import { webName } from "@/app/components/globalDetails";
import { esc } from "@/app/lib/guard";

/** Base URL of the site, without a trailing slash. */
export const siteUrl = () => String(process.env.NEXTAUTH_URL || 'http://localhost:3000').replace(/\/+$/, '');

/**
 * One branded email layout for every message the app sends.
 * `paragraphs` are plain strings (escaped here) or { html } for trusted markup.
 */
export function emailHtml({ title, greeting, paragraphs = [], button, footnote }) {
    const p = (x) => `<p style="margin:0 0 14px;color:#3f3f46;font-size:15px;line-height:1.6">${typeof x === 'string' ? esc(x) : x.html}</p>`;
    return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title></head>
<body style="margin:0;background:#f8f7fb;font-family:Segoe UI,Helvetica,Arial,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8f7fb;padding:32px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #ece7f3">
        <tr><td style="background:linear-gradient(135deg,#5a3872,#8a58ad,#d946ef);background-color:#6a4385;padding:22px 28px">
          <span style="color:#ffffff;font-size:20px;font-weight:800;letter-spacing:-.01em">${esc(webName)}</span>
        </td></tr>
        <tr><td style="padding:28px">
          <h1 style="margin:0 0 16px;color:#18181b;font-size:22px;line-height:1.3">${esc(title)}</h1>
          ${greeting ? p(greeting) : ''}
          ${paragraphs.map(p).join('')}
          ${button ? `<p style="margin:22px 0"><a href="${esc(button.href)}" style="display:inline-block;background:#6a4385;color:#ffffff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:10px">${esc(button.label)}</a></p>` : ''}
          ${footnote ? `<p style="margin:18px 0 0;color:#71717a;font-size:13px;line-height:1.5">${esc(footnote)}</p>` : ''}
        </td></tr>
        <tr><td style="padding:16px 28px;border-top:1px solid #f4f4f5;color:#a1a1aa;font-size:12px">The ${esc(webName)} team</td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

/** Send one email; returns true when the mail server accepted it. */
export async function sendEmail({ to, subject, ...content }) {
    try {
        const send = transporter.sendMail({ ...mailOption, to, subject: `${subject} · ${webName}`, html: emailHtml({ title: subject, ...content }) });
        const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('timed out')), 25_000));
        await Promise.race([send, timeout]);
        return true;
    } catch (err) {
        console.log("email failed:", err.message);
        return false;
    }
}

/** A trusted HTML fragment showing a value in a highlighted box (e.g. a temporary password). */
export const codeBox = (value) => ({ html: `<span style="display:inline-block;background:#f4f0f8;border:1px solid #e4d9ee;border-radius:8px;padding:8px 14px;font-family:Consolas,monospace;font-size:16px;color:#18181b">${esc(value)}</span>` });

/** Welcome email with a temporary password for an account someone else created. */
export function welcomeEmail({ to, name, school, password, role }) {
  return sendEmail({
    to,
    subject: 'Your account is ready',
    greeting: `Hello ${name},`,
    paragraphs: [
      `An account was created for you${role === 'admin' ? ' as the school admin of' : ' at'} ${school}. Sign in with this email and the temporary password below:`,
      codeBox(password),
      'Please change it after you sign in: open Account information and choose Change password.',
    ],
    button: { href: `${siteUrl()}/signin`, label: 'Sign in' },
    footnote: 'Keep this password private. Never share it with anyone.',
  });
}
