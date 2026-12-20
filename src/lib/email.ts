import nodemailer from "nodemailer";
import { business } from "./catalog";
export async function sendConfirmation(data: {
  name: string;
  email: string;
  service: string;
  professional: string;
  date: string;
  time: string;
}) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_FROM) return false;
  const escape = (s: string) =>
    s.replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c]!,
    );
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_PORT === "465",
    requireTLS: process.env.SMTP_PORT !== "465",
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
  });
  await transport.sendMail({
    from: process.env.SMTP_FROM,
    to: data.email,
    subject: "Tu reserva en Jaguar Society Studio",
    text: `Hola ${data.name}. Tu reserva está confirmada: ${data.service} con ${data.professional}, ${data.date} a las ${data.time}. ${business.address}. Llega 5 minutos antes. Contacto: ${business.phone} ${business.email}`,
    html: `<div style="background:#111513;color:#f4f4ef;padding:40px;font-family:Arial;max-width:560px"><h1 style="letter-spacing:8px;font-weight:400">JAGUAR</h1><p>SOCIETY STUDIO</p><hr><h2>Tu próximo ritual está confirmado.</h2><p>Hola ${escape(data.name)}, te esperamos.</p><p>${escape(data.service)} · ${escape(data.professional)}</p><p>${escape(data.date)} · ${escape(data.time)}</p><p>${escape(business.address)}</p><p>Llega 5 minutos antes para disfrutar de tu experiencia.</p><p>Contacto: ${escape(business.phone)} ${escape(business.email)}</p></div>`,
  });
  return true;
}
