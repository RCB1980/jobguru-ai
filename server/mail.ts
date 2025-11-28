import { Resend } from 'resend';

let connectionSettings: any;

async function getCredentials() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=resend',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  if (!connectionSettings || (!connectionSettings.settings.api_key)) {
    throw new Error('Resend not connected');
  }
  return {
    apiKey: connectionSettings.settings.api_key, 
    fromEmail: connectionSettings.settings.from_email
  };
}

async function getResendClient() {
  const { apiKey, fromEmail } = await getCredentials();
  return {
    client: new Resend(apiKey),
    fromEmail
  };
}

export async function sendVerificationEmail(
  to: string, 
  firstName: string, 
  verificationToken: string,
  language: string = 'pt'
) {
  const { client, fromEmail } = await getResendClient();
  
  const baseUrl = process.env.REPLIT_DEPLOYMENT 
    ? `https://${process.env.REPLIT_DEPLOYMENT}`
    : process.env.REPL_SLUG 
    ? `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co`
    : 'http://localhost:5000';
  
  const verifyUrl = `${baseUrl}/api/auth/verify?token=${verificationToken}`;
  
  const isPT = language.startsWith('pt');
  
  const subject = isPT 
    ? 'Confirme seu cadastro - JobGuru AI' 
    : 'Confirm your registration - JobGuru AI';
  
  const html = isPT ? `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #9333ea, #ec4899, #f97316); padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .header h1 { color: white; margin: 0; font-size: 28px; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: linear-gradient(135deg, #9333ea, #ec4899); color: white; padding: 14px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>JobGuru AI</h1>
        </div>
        <div class="content">
          <h2>Olá ${firstName}! 👋</h2>
          <p>Obrigado por se cadastrar no <strong>JobGuru AI</strong>!</p>
          <p>Para ativar sua conta e começar a acelerar sua carreira, clique no botão abaixo:</p>
          <p style="text-align: center;">
            <a href="${verifyUrl}" class="button">Confirmar Email</a>
          </p>
          <p>Ou copie e cole este link no seu navegador:</p>
          <p style="word-break: break-all; color: #666; font-size: 12px;">${verifyUrl}</p>
          <p><strong>Este link expira em 24 horas.</strong></p>
          <p>Se você não criou esta conta, pode ignorar este email.</p>
        </div>
        <div class="footer">
          <p>&copy; 2025 JobGuru AI - Sua carreira acelerada com IA</p>
        </div>
      </div>
    </body>
    </html>
  ` : `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #9333ea, #ec4899, #f97316); padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .header h1 { color: white; margin: 0; font-size: 28px; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: linear-gradient(135deg, #9333ea, #ec4899); color: white; padding: 14px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>JobGuru AI</h1>
        </div>
        <div class="content">
          <h2>Hello ${firstName}! 👋</h2>
          <p>Thank you for signing up for <strong>JobGuru AI</strong>!</p>
          <p>To activate your account and start accelerating your career, click the button below:</p>
          <p style="text-align: center;">
            <a href="${verifyUrl}" class="button">Confirm Email</a>
          </p>
          <p>Or copy and paste this link in your browser:</p>
          <p style="word-break: break-all; color: #666; font-size: 12px;">${verifyUrl}</p>
          <p><strong>This link expires in 24 hours.</strong></p>
          <p>If you didn't create this account, you can ignore this email.</p>
        </div>
        <div class="footer">
          <p>&copy; 2025 JobGuru AI - Your AI-powered career acceleration</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const result = await client.emails.send({
    from: fromEmail || 'JobGuru AI <noreply@resend.dev>',
    to: [to],
    subject,
    html,
  });

  console.log('[Mail] Verification email sent to:', to, 'Result:', result);
  return result;
}

export async function sendPasswordResetEmail(
  to: string,
  firstName: string,
  resetToken: string,
  language: string = 'pt'
) {
  const { client, fromEmail } = await getResendClient();
  
  const baseUrl = process.env.REPLIT_DEPLOYMENT 
    ? `https://${process.env.REPLIT_DEPLOYMENT}`
    : process.env.REPL_SLUG 
    ? `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co`
    : 'http://localhost:5000';
  
  const resetUrl = `${baseUrl}/reset-password?token=${resetToken}`;
  
  const isPT = language.startsWith('pt');
  
  const subject = isPT 
    ? 'Redefinir sua senha - JobGuru AI' 
    : 'Reset your password - JobGuru AI';
  
  const html = isPT ? `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #9333ea, #ec4899, #f97316); padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .header h1 { color: white; margin: 0; font-size: 28px; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: linear-gradient(135deg, #9333ea, #ec4899); color: white; padding: 14px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>JobGuru AI</h1>
        </div>
        <div class="content">
          <h2>Olá ${firstName}!</h2>
          <p>Recebemos uma solicitação para redefinir sua senha.</p>
          <p>Clique no botão abaixo para criar uma nova senha:</p>
          <p style="text-align: center;">
            <a href="${resetUrl}" class="button">Redefinir Senha</a>
          </p>
          <p><strong>Este link expira em 1 hora.</strong></p>
          <p>Se você não solicitou esta redefinição, pode ignorar este email.</p>
        </div>
        <div class="footer">
          <p>&copy; 2025 JobGuru AI</p>
        </div>
      </div>
    </body>
    </html>
  ` : `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #9333ea, #ec4899, #f97316); padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .header h1 { color: white; margin: 0; font-size: 28px; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: linear-gradient(135deg, #9333ea, #ec4899); color: white; padding: 14px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>JobGuru AI</h1>
        </div>
        <div class="content">
          <h2>Hello ${firstName}!</h2>
          <p>We received a request to reset your password.</p>
          <p>Click the button below to create a new password:</p>
          <p style="text-align: center;">
            <a href="${resetUrl}" class="button">Reset Password</a>
          </p>
          <p><strong>This link expires in 1 hour.</strong></p>
          <p>If you didn't request this reset, you can ignore this email.</p>
        </div>
        <div class="footer">
          <p>&copy; 2025 JobGuru AI</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const result = await client.emails.send({
    from: fromEmail || 'JobGuru AI <noreply@resend.dev>',
    to: [to],
    subject,
    html,
  });

  console.log('[Mail] Password reset email sent to:', to);
  return result;
}
