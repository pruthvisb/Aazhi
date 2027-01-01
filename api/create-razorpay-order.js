import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

/**
 * Vercel Serverless Function: POST /api/create-razorpay-order
 *
 * Security: computes payable amount strictly on the server from Supabase
 * `orders` (preferred, already calculated inside create_store_order RPC) or
 * from `products` + `coupons` tables. Never trusts a client-supplied amount.
 *
 * Required server-side environment variables (NEVER prefix with VITE_):
 * - RAZORPAY_KEY_ID
 * - RAZORPAY_KEY_SECRET
 * - SUPABASE_URL
 * - SUPABASE_SECRET_KEY
 */
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

  if (!supabaseUrl || !supabaseSecret) {
    return res.status(503).json({
      configured: false,
      error: 'Server database credentials are required for verified order pricing.'
    });
  }

  try {
    const supabaseAdmin = createClient(supabaseUrl, supabaseSecret);

    // Require a verified signed-in Supabase session (no anonymous payment orders)
    const authHeader = req.headers?.authorization || req.headers?.Authorization || '';
    const bearerToken = typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : '';
    if (!bearerToken) {
      return res.status(401).json({ error: 'Please sign in before proceeding to payment.' });
    }
    const { data: userData, error: authErr } = await supabaseAdmin.auth.getUser(bearerToken);
    if (authErr || !userData?.user) {
      return res.status(401).json({ error: 'Your session expired. Please sign in again to checkout.' });
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const orderNumber = body.order_number ? String(body.order_number).trim() : '';
    const items = Array.isArray(body.items) ? body.items : [];
    const couponCode = body.couponCode ? String(body.couponCode).trim().toUpperCase() : '';

    let serverTotalInr = 0;
    let receipt = `aaz-${Date.now()}`;

    if (orderNumber) {
      // Load verified pending order created by create_store_order RPC
      const { data: orderRow, error: orderErr } = await supabaseAdmin
        .from('orders')
        .select('id, order_number, total, payment_status')
        .eq('order_number', orderNumber)
        .single();

      if (orderErr || !orderRow) {
        return res.status(404).json({ error: 'Order not found.' });
      }
      if (orderRow.payment_status === 'paid') {
        return res.status(409).json({ error: 'Order is already paid.' });
      }
      serverTotalInr = Number(orderRow.total);
      receipt = String(orderRow.order_number).slice(0, 40);
    } else if (items.length > 0) {
      // Recompute subtotal & discount directly from Supabase products/coupons
      let subtotal = 0;
      for (const item of items) {
        const qty = Math.floor(Number(item?.quantity));
        const ref = String(item?.id || item?.slug || '').trim();
        if (!ref || !Number.isFinite(qty) || qty < 1) {
          return res.status(400).json({ error: 'Invalid item or quantity.' });
        }

        const query = supabaseAdmin
          .from('products')
          .select('id, name, price, stock_quantity');
        const { data: prod, error: prodErr } = UUID_RE.test(ref)
          ? await query.eq('id', ref).single()
          : await query.eq('slug', ref).single();

        if (prodErr || !prod) {
          return res.status(400).json({ error: `Product not found in database: ${ref}` });
        }
        if (Number(prod.stock_quantity) < qty) {
          return res.status(409).json({
            error: `Only ${prod.stock_quantity} left in stock for ${prod.name}.`
          });
        }
        subtotal += Number(prod.price) * qty;
      }

      let discount = 0;
      if (couponCode) {
        const { data: coupon } = await supabaseAdmin
          .from('coupons')
          .select('code, type, value, min_order, expiry, active')
          .eq('code', couponCode)
          .eq('active', true)
          .maybeSingle();

        const notExpired = !coupon?.expiry || new Date(coupon.expiry) >= new Date(new Date().toISOString().slice(0, 10));
        if (coupon && notExpired && subtotal >= Number(coupon.min_order || 0)) {
          discount = coupon.type === 'percent'
            ? Math.round(subtotal * (Number(coupon.value) / 100))
            : Math.min(subtotal, Number(coupon.value));
        }
      }

      serverTotalInr = Math.max(0, subtotal - discount);
    } else {
      return res.status(400).json({
        error: 'Provide order_number or items array so amount can be verified on the server.'
      });
    }

    if (!Number.isFinite(serverTotalInr) || serverTotalInr <= 0) {
      return res.status(400).json({ error: 'Invalid computed order total.' });
    }

    const amountPaise = Math.round(serverTotalInr * 100);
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
          order_number: orderNumber || receipt,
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

    // Bind Razorpay order ID to our pending Supabase order for cross-check on verification
    if (orderNumber) {
      await supabaseAdmin
        .from('orders')
        .update({ razorpay_order_id: data.id, updated_at: new Date().toISOString() })
        .eq('order_number', orderNumber);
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
