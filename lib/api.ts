export type DemoMalumot = {
  fullName: string;
  phone: string;
  venueCount?: number;
  city?: string;
  comment?: string;
  /** Honeypot. Odam bo'sh qoldiradi, bot to'ldiradi. */
  website?: string;
};

export class ApiXatosi extends Error {
  /**
   * `xabar` — backendning o'zbekcha `message` i (bo'lsa). Faqat 400 da
   * foydalanuvchiga ko'rsatiladi: u aynan nima noto'g'riligini aytadi.
   */
  constructor(
    readonly status: number,
    readonly xabar?: string,
  ) {
    super(`API ${status}`);
    this.name = 'ApiXatosi';
  }
}

export function apiManzil(yol: string): string {
  const asos = process.env.NEXT_PUBLIC_API_URL;
  if (asos === undefined || asos === '') {
    // Sozlama unutilsa forma jimgina ishlamay turardi. Baland
    // yiqilgani yaxshiroq.
    throw new Error('NEXT_PUBLIC_API_URL sozlanmagan');
  }
  return `${asos}/api/v1${yol}`;
}

/** Xato javobidan backend xabarini oladi; tana JSON bo'lmasa — yo'q. */
export async function xatoOl(javob: Response): Promise<ApiXatosi> {
  let xabar: string | undefined;
  try {
    const tana = (await javob.json()) as { message?: unknown };
    if (typeof tana.message === 'string') xabar = tana.message;
  } catch {
    // JSON emas (masalan proxy sahifasi) — status yetarli.
  }
  return new ApiXatosi(javob.status, xabar);
}

export async function demoYuborish(malumot: DemoMalumot): Promise<void> {
  const javob = await fetch(apiManzil('/public/demo-requests'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(malumot),
  });

  if (!javob.ok) throw new ApiXatosi(javob.status);
}
