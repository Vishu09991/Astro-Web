import { createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { services } from '@/data/services';
import { contactReceipt, contactSchema, type ContactEnquiry } from '@/lib/contact';
import { contactEndpoint } from '@/lib/contact-delivery';

const receiptWindow = 10 * 60 * 1000;
const recentReceipts = new Map<string, number>();
const inFlight = new Map<string, Promise<void>>();

async function deliver(endpoint: string, enquiry: Omit<ContactEnquiry, 'website'>) {
  const url = new URL(endpoint);
  if (url.protocol !== 'https:') throw new Error('HTTPS required.');
  const token = process.env.CONTACT_WEBHOOK_TOKEN;
  const response = await fetch(url, {
    method: 'POST',
    redirect: 'error',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(url.hostname !== 'formspree.io' && token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      ...enquiry,
      subject: 'Consultation enquiry — Shri Parashar Guruji',
      service: services.find(service => service.id === enquiry.service)?.name.en ?? 'General consultation',
      serviceId: enquiry.service,
      source: 'Shri Parashar Guruji website',
    }),
    signal: AbortSignal.timeout(15000),
    cache: 'no-store',
  });
  if (!response.ok || (await response.json())?.ok !== true) throw new Error('Delivery was not acknowledged.');
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin');
  if (origin && origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: 'This request is not allowed.' }, { status: 403 });
  }

  if (Number(request.headers.get('content-length')) > 16000) {
    return NextResponse.json({ error: 'Your message is too large.' }, { status: 413 });
  }

  let input;
  try {
    const body = await request.text();
    if (body.length > 16000) return NextResponse.json({ error: 'Your message is too large.' }, { status: 413 });
    input = contactSchema.safeParse(JSON.parse(body));
  } catch {
    return NextResponse.json({ error: 'Please check the form and try again.' }, { status: 400 });
  }

  if (!input.success) return NextResponse.json({ error: 'Please check the form.' }, { status: 400 });
  const endpoint = contactEndpoint();
  if (!endpoint) {
    return NextResponse.json({ error: 'Online enquiries are unavailable. Your message has not been sent.' }, { status: 503 });
  }

  const { website, ...enquiry } = input.data;
  void website;
  const key = createHash('sha256').update(JSON.stringify([endpoint, enquiry])).digest('hex');
  const now = Date.now();
  for (const [hash, expires] of recentReceipts) {
    if (expires > now) break;
    recentReceipts.delete(hash);
  }
  if (recentReceipts.has(key)) return NextResponse.json({ message: contactReceipt });

  let delivery = inFlight.get(key);
  if (!delivery) {
    if (inFlight.size >= 32) {
      return NextResponse.json({ error: 'Please try again in a moment.' }, { status: 429, headers: { 'Retry-After': '5' } });
    }
    delivery = deliver(endpoint, enquiry).then(() => {
      if (recentReceipts.size >= 512) recentReceipts.delete(recentReceipts.keys().next().value!);
      recentReceipts.set(key, Date.now() + receiptWindow);
    }).finally(() => inFlight.delete(key));
    inFlight.set(key, delivery);
  }

  try {
    await delivery;
    return NextResponse.json({ message: contactReceipt });
  } catch {
    return NextResponse.json({ error: 'Delivery could not be confirmed. Please try again later or use the contact options on this page.' }, { status: 502 });
  }
}
