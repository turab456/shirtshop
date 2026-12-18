import { PRODUCTS } from '../data/products';

const FALLBACK_COUPONS = {
  SHIRT10: 0.1,
  WELCOME15: 0.15,
};

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return data;
}

export async function fetchProducts(params = {}) {
  try {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query.set(key, String(value));
      }
    });
    const qs = query.toString();
    const data = await requestJson(`/api/products${qs ? `?${qs}` : ''}`);
    if (Array.isArray(data.products) && data.products.length > 0) {
      return data.products;
    }
  } catch {
    // Fall back to local catalog when backend/DB is offline
  }
  return PRODUCTS;
}

export async function fetchProductBySlug(slug) {
  try {
    const data = await requestJson(`/api/products/${encodeURIComponent(slug)}`);
    if (data.product) return data.product;
  } catch {
    // Fall back to local catalog
  }
  return PRODUCTS.find((item) => item.id === slug) || PRODUCTS[0];
}

export async function validateCouponApi(code, subtotal) {
  const cleanCode = String(code || '').trim().toUpperCase();
  try {
    return await requestJson('/api/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code: cleanCode, subtotal }),
    });
  } catch (err) {
    // If backend returned a validation error (400/404), rethrow it
    if (err.status === 400 || err.status === 404) {
      throw err;
    }
    // Otherwise backend is offline — use local fallback coupons
    const rate = FALLBACK_COUPONS[cleanCode];
    if (!rate) {
      throw new Error('Invalid code. Try SHIRT10 or WELCOME15.');
    }
    return {
      code: cleanCode,
      discountType: 'percent',
      discountValue: rate * 100,
      discountAmount: Math.round(subtotal * rate),
    };
  }
}

export async function createOrderApi(payload) {
  try {
    const token =
      typeof window !== 'undefined'
        ? window.localStorage.getItem('tss_token_v1')
        : null;
    const data = await requestJson('/api/orders', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: JSON.stringify(payload),
    });
    return data.order;
  } catch (err) {
    if (err.status === 400 || err.status === 404 || err.status === 409) {
      throw err;
    }
    // Backend offline fallback: create local preview order
    const orderId = `TSS-${Date.now().toString().slice(-6)}`;
    const subtotal = payload.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const rate = payload.couponCode ? FALLBACK_COUPONS[payload.couponCode] || 0 : 0;
    const discountAmount = Math.round(subtotal * rate);
    const shippingFee = subtotal >= 999 || subtotal === 0 ? 0 : 99;
    return {
      id: orderId,
      createdAt: new Date().toISOString(),
      status: 'Order Placed',
      items: payload.items,
      subtotal,
      discountAmount,
      coupon: payload.couponCode || null,
      shippingFee,
      total: Math.max(0, subtotal - discountAmount + shippingFee),
      paymentMethod: payload.paymentMethod,
      shippingAddress: payload.shippingAddress,
    };
  }
}

export async function fetchOrderApi(orderNumber) {
  try {
    const data = await requestJson(
      `/api/orders/${encodeURIComponent(orderNumber)}`
    );
    return data.order || null;
  } catch {
    return null;
  }
}
