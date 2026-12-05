import { NextRequest, NextResponse } from 'next/server';
import { generateUpiPayload } from '@/lib/upi';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || '').trim();
    const phone = String(body.phone || '').trim();
    const email = String(body.email || '').trim();

    if (!name || !phone) {
      return NextResponse.json(
        { error: 'Please enter your name and phone number.' },
        { status: 400 }
      );
    }

    const orderNumber = `MKA1-TEST-${Date.now().toString().slice(-6)}`;
    const upiPayload = await generateUpiPayload({
      orderNumber,
      amountMinor: 100, // ₹1.00 (100 paise)
      note: `MKA-1 Test Booking (${orderNumber})`,
    });

    return NextResponse.json({
      success: true,
      booking: {
        name,
        phone,
        email,
        orderNumber,
        amountRupees: '1.00',
      },
      upiPayload,
    });
  } catch (err: any) {
    console.error('[TestPay API] Error:', err);
    return NextResponse.json(
      { error: 'Failed to generate ₹1 test payment.' },
      { status: 500 }
    );
  }
}
