import { NextApiRequest, NextApiResponse } from 'next';
import { getPolarClient } from '@/lib/clients/polar';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Check if the Polar configuration is set
  const productId = process.env.POLAR_PRODUCT_ID;
  const successUrl = `${process.env.NEXT_PUBLIC_REFERRER_URL!}/?success=true&checkout_id={CHECKOUT_ID}`;

  if (!productId || !successUrl) {
    console.error('Missing Polar configuration');
    return res.status(500).json({ error: 'Checkout service not configured' });
  }

  try {
    // Get configured Polar client
    const polar = getPolarClient();

    // Create a checkout session
    const checkoutSession = await polar.checkouts.create({
      products: [productId],
      successUrl,
    });

    // Redirect to the checkout URL
    if (checkoutSession.url) {
      return res.redirect(303, checkoutSession.url);
    } else {
      throw new Error('No checkout URL returned');
    }
  } catch (error) {
    console.error('Checkout error:', error);
    return res.status(500).json({ error: 'Failed to create checkout session' });
  }
}