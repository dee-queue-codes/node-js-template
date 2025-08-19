export interface MailPort {
    send(to: string, subject: string, html: string): Promise<void>;
  }
  