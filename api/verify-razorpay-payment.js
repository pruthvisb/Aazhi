import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

/**
 * Vercel Serverless Function: POST /api/verify-razorpay-payment
 *
 * Security checks performed before marking an order as paid:
 * 1. HMAC-SHA256 signature verification using crypto.timingSafeEqual
 * 2. Cross-checks stored Supabase order's razorpay_order_id & expected INR total
 * 3. Fetches payment status/amount directly from Razorpay API
 *
 * Required server-side environment variables (NEVER prefix with VITE_):
 * - RAZORPAY_KEY_ID
 * - RAZORPAY_KEY_SECRET
 * - SUPABASE_URL
 * - SUPABASE_SECRET_KEY
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseSecret = process.env.SUPABASE_SECRET_KEY;

  if (!keyId || !keySecret) {
    return res.status(503).json({
      configured: false,
      error: 'Razorpay API keys are not configured on the server yet.'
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

    // 1. Verify HMAC-SHA256 signature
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

    // 2. Fetch payment directly from Razorpay API to verify currency, amount & status
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const paymentResp = await fetch(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(String(rzpPaymentId))}`,
      { headers: { Authorization: `Basic ${auth}` } }
    );
    const payment = await paymentResp.json();
    if (!paymentResp.ok) {
      return res.status(400).json({ verified: false, error: 'Unable to verify payment with Razorpay.' });
    }
    if (payment.order_id !== rzpOrderId || payment.currency !== 'INR') {
      return res.status(400).json({ verified: false, error: 'Payment metadata mismatch.' });
    }
    if (payment.status !== 'captured' && payment.status !== 'authorized') {
      return res.status(400).json({ verified: false, error: `Payment status is ${payment.status}.` });
    }

    // 3. Cross-check amount & order ID in Supabase before marking paid
    let orderUpdated = false;
    if (orderNumber && supabaseUrl && supabaseSecret) {
      const supabaseAdmin = createClient(supabaseUrl, supabaseSecret);
      const { data: orderRow, error: fetchErr } = await supabaseAdmin
        .from('orders')
        .select('id, total, razorpay_order_id')
        .eq('order_number', String(orderNumber))
        .single();

      if (fetchErr || !orderRow) {
        return res.status(404).json({ verified: false, error: 'Order record not found.' });
      }
      if (orderRow.razorpay_order_id && orderRow.razorpay_order_id !== rzpOrderId) {
        return res.status(400).json({ verified: false, error: 'Order ID does not match payment.' });
      }

      const expectedPaise = Math.round(Number(orderRow.total) * 100);
      if (Number(payment.amount) !== expectedPaise) {
        return res.status(400).json({
          verified: false,
          error: 'Paid amount does not match order total.'
        });
      }

      const { error: updErr } = await supabaseAdmin
        .from('orders')
        .update({
          payment_status: 'paid',
          razorpay_order_id: rzpOrderId,
          razorpay_payment_id: rzpPaymentId,
          updated_at: new Date().toISOString()
        })
        .eq('id', orderRow.id);

      if (!updErr) orderUpdated = true;
      else console.error('Supabase order payment update error:', updErr.message);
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
