import { NextRequest, NextResponse } from 'next/server';
import { put } from '@vercel/blob';

const VALID_CATEGORIES = new Set([
  'bug',
  'idea',
  'vehicles_map',
  'performance',
  'praise',
]);

interface FeedbackContextPayload {
  district?: string;
  vehicle?: string;
  cameraMode?: string;
  missionsMode?: boolean;
  viewport?: string;
}

interface FeedbackRequestPayload {
  category?: string;
  rating?: number;
  name?: string;
  message?: string;
  includeContext?: boolean;
  context?: FeedbackContextPayload;
}

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as FeedbackRequestPayload | null;
  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const rawCategory = typeof body.category === 'string' ? body.category : 'idea';
  const category = VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'idea';
  const ratingNum = typeof body.rating === 'number' && Number.isFinite(body.rating) ? body.rating : 5;
  const rating = Math.min(5, Math.max(1, Math.round(ratingNum)));
  const name = sanitizeText(body.name, 80) || 'Anonymous Citizen';
  const message = sanitizeText(body.message, 1500);

  if (message.length < 3) {
    return NextResponse.json(
      { error: 'Please write at least 3 characters of feedback before sending.' },
      { status: 400 }
    );
  }

  const context =
    body.includeContext && body.context && typeof body.context === 'object'
      ? {
          district: sanitizeText(body.context.district, 60) || undefined,
          vehicle: sanitizeText(body.context.vehicle, 60) || undefined,
          cameraMode: sanitizeText(body.context.cameraMode, 30) || undefined,
          missionsMode: Boolean(body.context.missionsMode),
          viewport: sanitizeText(body.context.viewport, 32) || undefined,
        }
      : undefined;

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const record = {
    id,
    createdAt,
    category,
    rating,
    name,
    message,
    context,
    userAgent: sanitizeText(request.headers.get('user-agent'), 200) || undefined,
  };

  let blobPathname: string | null = null;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const safeTimestamp = createdAt.replace(/[:.]/g, '-');
      const blob = await put(
        `feedback/${safeTimestamp}_${id}.json`,
        JSON.stringify(record, null, 2),
        {
          access: 'private',
          contentType: 'application/json',
          addRandomSuffix: false,
        }
      );
      blobPathname = blob.pathname;
    } catch (err) {
      console.error('[SuvanCity Feedback] Blob store write failed:', err);
      return NextResponse.json(
        { error: 'Failed to save feedback right now. Please try again shortly.' },
        { status: 500 }
      );
    }
  }

  console.info(
    JSON.stringify({
      event: 'suvan_city_feedback',
      id,
      createdAt,
      category,
      rating,
      storedInBlob: Boolean(blobPathname),
      blobPathname,
    })
  );

  return NextResponse.json(
    {
      ok: true,
      id,
      createdAt,
      persisted: Boolean(blobPathname),
    },
    { status: 201 }
  );
}
