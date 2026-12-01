import { NextRequest, NextResponse } from 'next/server';
import { messagesService } from '@/services/messages.service';
import { verifySameOriginRequest } from '@/lib/security/csrf';
import { checkDistributedRateLimit } from '@/lib/security/rate-limit';
import { parseJsonBodyWithLimit } from '@/lib/security/admin-http';
import { getClientIp, sanitizePlainText } from '@/lib/security/sanitize';
import { contactMessageSchema } from '@/lib/validation/schemas';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const csrf = verifySameOriginRequest(req, { requireJson: true });
  if (!csrf.ok) {
    return NextResponse.json({ success: false, error: csrf.error }, { status: csrf.status });
  }

  const ip = getClientIp(req);
  const rateLimit = await checkDistributedRateLimit({
    key: `contact:${ip}`,
    max: 5,
    windowMs: 15 * 60 * 1000,
  });

  if (!rateLimit.success) {
    return NextResponse.json(
      {
        success: false,
        error: 'Too many messages sent. Please try again later or reach out directly via email.',
      },
      {
        status: 429,
        headers: { 'Retry-After': String(rateLimit.resetInSeconds) },
      }
    );
  }

  const parsedBody = await parseJsonBodyWithLimit(req, 16_384);
  if (!parsedBody.ok) {
    return NextResponse.json(
      { success: false, error: parsedBody.error },
      { status: parsedBody.status }
    );
  }
  const rawBody = parsedBody.data;

  // Silent bot trap: accept without persisting if honeypot field is populated
  const honeypotValue = (rawBody as Record<string, unknown>).company_website;
  if (typeof honeypotValue === 'string' && honeypotValue.length > 0) {
    return NextResponse.json(
      { success: true, message: 'Message received.' },
      { status: 200 }
    );
  }

  const validation = contactMessageSchema.safeParse(rawBody);
  if (!validation.success) {
    return NextResponse.json(
      {
        success: false,
        error: validation.error.issues[0]?.message || 'Invalid contact submission',
      },
      { status: 400 }
    );
  }

  const cleanName = sanitizePlainText(validation.data.name, 100);
  const cleanTopic = validation.data.topic ? sanitizePlainText(validation.data.topic, 120) : '';
  const cleanMessage = sanitizePlainText(validation.data.message, 1000);

  if (cleanName.length < 2) {
    return NextResponse.json(
      { success: false, error: 'Name must be at least 2 characters' },
      { status: 400 }
    );
  }

  if (cleanMessage.length < 5) {
    return NextResponse.json(
      { success: false, error: 'Message must be at least 5 characters' },
      { status: 400 }
    );
  }

  const formattedMessage = (
    cleanTopic ? `[${cleanTopic}] ${cleanMessage}` : cleanMessage
  ).slice(0, 1000);

  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      {
        success: false,
        error: 'Message service is temporarily unavailable. Please use direct email or WhatsApp.',
      },
      { status: 503 }
    );
  }

  try {
    const created = await messagesService.createMessage({
      name: cleanName,
      email: validation.data.email ?? null,
      message: formattedMessage,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Message received! Saran will get back to you soon.',
        id: created.id,
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    console.error('[CONTACT POST API ERROR]', err);
    return NextResponse.json(
      {
        success: false,
        error: 'Could not send message right now. Please try email or WhatsApp.',
      },
      { status: 500 }
    );
  }
}
