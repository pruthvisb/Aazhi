import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

/**
 * Vercel Serverless Function: POST /api/verify-razorpay-payment
 *
 * Verifies the HMAC-SHA256 signature from Razorpay Checkout and optionally marks
 * the matching Supabase order as paid using server-side credentials.
 *
 * Required server-side environment variables (NEVER prefix with VITE_):
 * - RAZORPAY_KEY_SECRET
 * Optional (to auto-mark order paid in Supabase):
 * - SUPABASE_URL
 * - SUPABASE_SECRET_KEY
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    return res.status(503).json({
      configured: false,
      error: 'Razorpay secret key is not configured on the server yet.'
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const {
      razorpay_order_id: rzpOrderId,
      razorpay_payment_id: rzpPaymentId,
      razorpay_signature: rzpSignature,
      order_number: orderNumber
    } = body;

    if (!rzpOrderId || !rzpPaymentId || !rzpSignature) {
      return res.status(400).json({ error: 'Missing Razorpay payment verification fields.' });
    }

    const expected = crypto
      .createHmac('sha256', keySecret)
      .update(`${rzpOrderId}|${rzpPaymentId}`)
      .digest('hex');

    const expectedBuf = Buffer.from(expected, 'utf8');
    const actualBuf = Buffer.from(String(rzpSignature), 'utf8');
    const isValid =
      expectedBuf.length === actualBuf.length &&
      crypto.timingSafeEqual(expectedBuf, actualBuf);

    if (!isValid) {
      return res.status(400).json({ verified: false, error: 'Invalid payment signature.' });
    }

    let orderUpdated = false;
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseSecret = process.env.SUPABASE_SECRET_KEY;

    if (orderNumber && supabaseUrl && supabaseSecret) {
      const supabaseAdmin = createClient(supabaseUrl, supabaseSecret);
      const { error } = await supabaseAdmin
        .from('orders')
        .update({
          payment_status: 'paid',
          razorpay_order_id: rzpOrderId,
          razorpay_payment_id: rzpPaymentId,
          updated_at: new Date().toISOString()
        })
        .eq('order_number', String(orderNumber));

      if (!error) orderUpdated = true;
      else console.error('Supabase order payment update error:', error.message);
    }

    return res.status(200).json({
      verified: true,
      orderUpdated,
      razorpay_order_id: rzpOrderId,
      razorpay_payment_id: rzpPaymentId
    });
  } catch (err) {
    console.error('verify-razorpay-payment error:', err);
    return res.status(500).json({ error: 'Unable to verify payment.' });
  }
}
