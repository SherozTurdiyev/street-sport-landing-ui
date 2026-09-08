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
  constructor(readonly status: number) {
    super(`API ${status}`);
    this.name = 'ApiXatosi';
  }
}

export async function demoYuborish(malumot: DemoMalumot): Promise<void> {
  const asos = process.env.NEXT_PUBLIC_API_URL;
  if (asos === undefined || asos === '') {
    // Sozlama unutilsa forma jimgina ishlamay turardi. Baland
    // yiqilgani yaxshiroq.
    throw new Error('NEXT_PUBLIC_API_URL sozlanmagan');
  }

  const javob = await fetch(`${asos}/api/v1/public/demo-requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(malumot),
  });

  if (!javob.ok) throw new ApiXatosi(javob.status);
}
