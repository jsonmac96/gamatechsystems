import "server-only";
import nodemailer from "nodemailer";
import { audit } from "@/lib/db";
import { env } from "@/lib/env";
import { SITE } from "@/lib/site";
import type { LeadInput } from "@/lib/validate";

/**
 * Email the sales team about a new enquiry.
 *
 * Runs after the visitor has already been shown "thank you" (see the `after()`
 * call in app/actions/lead.ts), so a slow or unavailable mail server can never
 * delay or fail a submission. The enquiry is in the database before this runs;
 * the email is a convenience on top of the admin inbox, not the record.
 *
 * Safety:
 *  - Plain text only. Nothing the visitor typed is ever interpreted as HTML
 *    by a mail client.
 *  - Every visitor-supplied value is flattened to one line where it lands in a
 *    header (subject, reply-to name), so it cannot add headers of its own.
 *  - Addresses are passed as { name, address } objects, never as strings for
 *    the address parser to interpret.
 *  - The transport refuses file and URL access, requires TLS, and gives up
 *    quickly rather than holding the function open.
 *
 * Never throws: every failure is logged and recorded in the audit log.
 */
export async function notifyNewLead(lead: LeadInput, leadId: number): Promise<void> {
  const config = env.leadNotify;
  const target = `lead:${leadId}`;

  try {
    if (!config.enabled) {
      await audit({
        actor: "system",
        action: "lead.notify_skipped",
        target,
        detail: "SMTP_USER / SMTP_PASS not set",
      });
      return;
    }

    const transport = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      // On a non-465 port, insist on STARTTLS: never send credentials in clear.
      requireTLS: !config.secure,
      auth: { user: config.user, pass: config.pass },
      tls: { minVersion: "TLSv1.2" },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
      disableFileAccess: true,
      disableUrlAccess: true,
    });

    const replyTo = isPlainEmail(lead.email)
      ? { name: oneLine(lead.name, 80), address: lead.email }
      : undefined;

    const info = await transport.sendMail({
      from: { name: `${SITE.name} website`, address: config.from },
      to: config.recipients,
      replyTo,
      subject: subjectFor(lead),
      text: bodyFor(lead, leadId),
    });

    await audit({
      actor: "system",
      action: "lead.notified",
      target,
      detail: `sent to ${config.recipients.length} recipient(s)`,
    });
    // Keep the message id for tracing; it contains no personal data.
    console.info(`[lead-notify] ${target} sent ${info.messageId ?? ""}`);
  } catch (error) {
    const code = errorCode(error);
    console.error(`[lead-notify] ${target} failed: ${code}`);
    try {
      await audit({ actor: "system", action: "lead.notify_failed", target, detail: code });
    } catch {
      /* the database is unavailable too; the console line above is the record */
    }
  }
}

function subjectFor(lead: LeadInput): string {
  const who = oneLine(lead.name, 80);
  const company = lead.company ? ` (${oneLine(lead.company, 80)})` : "";
  const about = lead.service ? ` – ${oneLine(lead.service, 60)}` : "";
  return `New enquiry: ${who}${company}${about}`;
}

function bodyFor(lead: LeadInput, leadId: number): string {
  const received = new Intl.DateTimeFormat("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Manila",
  }).format(new Date());

  const rows: [string, string][] = [
    ["Name", lead.name],
    ["Email", lead.email],
    ["Phone", lead.phone],
    ["Company", lead.company],
    ["Interested in", lead.service],
    ["Budget", lead.budget],
    ["Sent from page", lead.sourcePath],
  ];

  return [
    `A new enquiry came in through ${SITE.name} website.`,
    "",
    ...rows.filter(([, value]) => value).map(([label, value]) => `${label}: ${oneLine(value, 200)}`),
    `Received: ${received} (Philippine time)`,
    "",
    "Message:",
    "--------",
    lead.message,
    "--------",
    "",
    "Reply to this email to answer them directly.",
    `View and update it in the admin: ${env.siteUrl}/admin/leads (enquiry #${leadId})`,
  ].join("\n");
}

/** Collapse to a single line with no control characters, capped in length. */
function oneLine(value: string, max: number): string {
  return value.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

function isPlainEmail(value: string): boolean {
  return /^[^\s@<>()[\]\\,;:"]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(value) && value.length <= 254;
}

/** A short, secret-free description of a failure for the audit log. */
function errorCode(error: unknown): string {
  if (error && typeof error === "object") {
    const e = error as { code?: unknown; responseCode?: unknown };
    const parts = [
      typeof e.code === "string" ? e.code : "",
      typeof e.responseCode === "number" ? `SMTP ${e.responseCode}` : "",
    ].filter(Boolean);
    if (parts.length) return parts.join(" ");
  }
  return "unknown error";
}
