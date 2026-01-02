import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import Stripe from "https://esm.sh/stripe@11.1.0?target=deno"

// CORS headers to allow your React app to talk to this backend
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // 1. Handle browser pre-flight checks (CORS)
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // 2. Initialize Stripe with your Secret Key
    // Note: Deno.env.get pulls from Supabase secrets, not a local .env file
    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') ?? '', {
      httpClient: Stripe.createFetchHttpClient(),
    })

    // 3. Parse the data sent from your PaywallScreen.tsx
    const { amount, customerEmail } = await req.json()

    // 4. Create the PaymentIntent on Stripe's server
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount, // in cents (e.g., 2999 = $29.99)
      currency: 'usd',
      receipt_email: customerEmail,
      automatic_payment_methods: { enabled: true },
    })

    // 5. Send the clientSecret back to the app
    return new Response(
      JSON.stringify({ clientSecret: paymentIntent.client_secret }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    )
  }
})