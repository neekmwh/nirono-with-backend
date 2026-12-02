import { logger } from "./logger.js";

export type Mail = { to: string; subject: string; text: string };

/** Provider-agnostic. Swap the implementation (SMTP, SES, local SMS/email gateway) without touching callers. */
export interface Mailer {
  send(mail: Mail): Promise<void>;
}

/** Dev/test driver: logs instead of sending. Links contain one-time tokens, so never use this in production. */
export class ConsoleMailer implements Mailer {
  public readonly outbox: Mail[] = [];
  async send(mail: Mail) {
    this.outbox.push(mail);
    if (process.env.NODE_ENV === "production") {
      // Bodies carry one-time tokens: never log them in production.
      logger.warn({ to: mail.to, subject: mail.subject }, "mail NOT delivered: no mail provider configured");
    } else {
      logger.info({ to: mail.to, subject: mail.subject, text: mail.text }, "mail (console driver)");
    }
  }
}

export const mailer: Mailer = new ConsoleMailer();
