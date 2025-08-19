import type { MailPort } from '../ports/mail.port.js';

export class ConsoleMailAdapter implements MailPort {
  async send(to: string, subject: string, html: string): Promise<void> {
    // In production, replace with nodemailer / provider SDK
    console.log('📧 [MAIL] ---------------------------------');
    console.log('To:', to);
    console.log('Subject:', subject);
    console.log('HTML:\n', html);
    console.log('-------------------------------------------');
  }
}
