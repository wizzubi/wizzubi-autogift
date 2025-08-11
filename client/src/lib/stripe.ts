import { loadStripe } from '@stripe/stripe-js';

// Initialize Stripe with public key or fallback for development
const stripePublicKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY || 'pk_test_mock';

export const stripePromise = loadStripe(stripePublicKey);
