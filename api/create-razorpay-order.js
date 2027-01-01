import crypto from 'node:crypto';

/**
 * Vercel Serverless Function: POST /api/create-razorpay-order
 *
 * Required server-side environment variables (NEVER prefix with VITE_):
 * - RAZORPAY_KEY_ID
 * - RAZORPAY_KEY_SECRET
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return res.status(503).json({
      configured: false,
      error: 'Razorpay API keys are not configured on the server yet.'
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const amountInRupees = Number(body.amount);
    const receipt = String(body.receipt || `aaz-${Date.now()}`).slice(0, 40);
    const notes = body.notes && typeof body.notes === 'object' ? body.notes : {};

    if (!Number.isFinite(amountInRupees) || amountInRupees <= 0) {
      return res.status(400).json({ error: 'Invalid order amount.' });
    }

    const amountPaise = Math.round(amountInRupees * 100);
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');

    const rzpResponse = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt,
        notes: {
          ...notes,
          nonce: crypto.randomBytes(4).toString('hex')
        }
      })
    });

    const data = await rzpResponse.json();
    if (!rzpResponse.ok) {
      return res.status(rzpResponse.status).json({
        error: data?.error?.description || 'Failed to create Razorpay order.'
      });
    }

    return res.status(200).json({
      configured: true,
      keyId,
      orderId: data.id,
      amount: data.amount,
      currency: data.currency,
      receipt: data.receipt
    });
  } catch (err) {
    console.error('create-razorpay-order error:', err);
    return res.status(500).json({ error: 'Unable to initialize payment order.' });
  }
}
