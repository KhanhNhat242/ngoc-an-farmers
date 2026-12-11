import nodemailer, { type Transporter } from 'nodemailer'
import { Resend } from 'resend'

/**
 * Gửi email (REQUIREMENTS F14c), chọn dịch vụ bằng EMAIL_PROVIDER:
 * - "smtp":   Gmail SMTP (hoặc SMTP bất kỳ) – SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS (Gmail: App Password)
 * - "resend": Resend – RESEND_API_KEY (EMAIL_FROM phải thuộc tên miền đã xác thực, hoặc onboarding@resend.dev khi thử)
 * - để trống: không gửi thật, ghi nội dung ra console
 */
export type Mail = { to: string[]; subject: string; text: string; html: string }

export const emailProvider = () => process.env.EMAIL_PROVIDER?.trim().toLowerCase() || ''

const fromHeader = () => {
  const address = process.env.EMAIL_FROM || process.env.SMTP_USER || 'no-reply@example.com'
  const name = process.env.EMAIL_FROM_NAME || 'Ngọc An Farmers Market'
  return `"${name.replace(/"/g, '')}" <${address}>`
}

let transport: Transporter | undefined

export async function sendMail(mail: Mail) {
  if (!mail.to.length) return
  const provider = emailProvider()

  if (provider === 'smtp') {
    const port = Number(process.env.SMTP_PORT || 465)
    transport ??= nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
    await transport.sendMail({ from: fromHeader(), ...mail })
    return
  }

  if (provider === 'resend') {
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({ from: fromHeader(), ...mail })
    if (error) throw new Error(`Resend: ${error.message}`)
    return
  }

  console.info(`[email] (EMAIL_PROVIDER trống – không gửi thật)\nTới: ${mail.to.join(', ')}\nTiêu đề: ${mail.subject}\n${mail.text}`)
}
