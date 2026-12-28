import { ActionError, defineAction } from 'astro:actions'
import { z } from 'astro/zod'
import { checkBotId } from 'botid/server'
import { Resend } from 'resend'
import { COMPANY } from '@/consts'
import { env } from '@/env'

const resend = new Resend(env.RESEND_API_KEY)
const REGEX_EMAIL_NEWLINE = /[\r\n]/gu

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export const server = {
  sendContact: defineAction({
    accept: 'form',
    input: z.object({
      name: z.string().trim().min(1).max(50),
      email: z.email().trim().max(256),
      message: z.string().trim().min(1).max(1000),
    }),
    handler: async ({ name, email, message }) => {
      const verification = await checkBotId()
      if (verification.isBot) {
        throw new ActionError({
          code: 'FORBIDDEN',
          message: 'Access denied',
        })
      }

      const nameSafe = escapeHtml(name)
      const emailSafe = escapeHtml(email)
      const messageSafe = escapeHtml(message)

      const cleanReplyTo = email.replace(REGEX_EMAIL_NEWLINE, '')

      const { data, error } = await resend.emails.send({
        from: `${COMPANY.nameShort} <${COMPANY.emails.noReply}>`,
        to: [COMPANY.emails.web],
        replyTo: cleanReplyTo,

        subject: 'Mensaje de Contacto Web',
        html: `
          <p><strong>Nombre:</strong> ${nameSafe}</p>
          <p><strong>Correo:</strong> ${emailSafe}</p>
          <p><strong>Mensaje:</strong></p>
          <p>${messageSafe.replaceAll('\n', '<br>')}</p>
        `,
      })

      if (error) {
        throw new ActionError({
          code: 'BAD_REQUEST',
          message: error.message,
        })
      }

      return data
    },
  }),
  sendPrayerRequest: defineAction({
    accept: 'form',
    input: z.object({
      from: z.string().trim().min(1).max(50),
      to: z.string().trim().min(1).max(50),

      reason: z.string().trim().min(1).max(200),

      email: z.email().trim().max(256),
      phone: z
        .string()
        .trim()
        .max(20)
        .transform(v => v || undefined)
        .optional(),
      message: z.string().trim().min(1).max(500),
    }),
    handler: async ({ from, to, reason, email, phone, message }) => {
      const verification = await checkBotId()
      if (verification.isBot) {
        throw new ActionError({
          code: 'FORBIDDEN',
          message: 'Access denied',
        })
      }

      const fromSafe = escapeHtml(from)
      const toSafe = escapeHtml(to)
      const reasonSafe = escapeHtml(reason)
      const emailSafe = escapeHtml(email)
      const phoneSafe = phone ? escapeHtml(phone) : '<em>No proporcionado</em>'
      const messageSafe = escapeHtml(message)

      const cleanReplyTo = emailSafe.replace(REGEX_EMAIL_NEWLINE, '')

      const { data, error } = await resend.emails.send({
        from: `${COMPANY.nameShort} <${COMPANY.emails.noReply}>`,
        to: [COMPANY.emails.web],
        replyTo: cleanReplyTo,
        subject: 'Mensaje de Oración Web',
        html: `
          <p><strong>De:</strong> ${fromSafe}</p>
          <p><strong>Para:</strong> ${toSafe}</p>
          <p><strong>Razón:</strong> ${reasonSafe}</p>

          <p><strong>Correo:</strong> ${emailSafe}</p>
          <p><strong>Teléfono:</strong> ${phoneSafe}</p>
          <p><strong>Mensaje:</strong></p>
          <p>${messageSafe.replaceAll('\n', '<br>')}</p>
        `,
      })

      if (error) {
        throw new ActionError({
          code: 'BAD_REQUEST',
          message: error.message,
        })
      }

      return data
    },
  }),
}
