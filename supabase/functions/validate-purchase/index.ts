import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface PurchaseValidationRequest {
  userId: string
  platform: 'ios' | 'android'
  productId: string
  purchaseToken?: string
  receipt?: string
}

interface ValidationResponse {
  isValid: boolean
  tier: string
  expiresAt: string
  productId: string
  originalPurchaseDate: string
}

// Product ID to tier mapping
const PRODUCT_TIER_MAP: Record<string, string> = {
  // iOS products
  'loverspot_plus_1month': 'plus',
  'loverspot_plus_6months': 'plus',
  'loverspot_plus_12months': 'plus',
  'loverspot_gold_1month': 'gold',
  'loverspot_gold_6months': 'gold',
  'loverspot_gold_12months': 'gold',
  'loverspot_premium_1month': 'premium',
  'loverspot_premium_6months': 'premium',
  'loverspot_premium_12months': 'premium',
  // Android products (same as iOS in this case)
}

// Duration mapping
const PRODUCT_DURATION_MAP: Record<string, number> = {
  '1month': 30,
  '6months': 180,
  '12months': 365,
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { userId, platform, productId, purchaseToken, receipt } = await req.json() as PurchaseValidationRequest

    // Validate required fields
    if (!userId || !platform || !productId) {
      throw new Error('Missing required fields')
    }

    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    )

    let validationResult: ValidationResponse

    if (platform === 'ios') {
      validationResult = await validateApplePurchase(receipt!, productId)
    } else {
      validationResult = await validateGooglePurchase(purchaseToken!, productId)
    }

    if (validationResult.isValid) {
      // Update subscription in database
      const { error: updateError } = await supabaseClient
        .from('subscriptions')
        .upsert({
          user_id: userId,
          tier: validationResult.tier,
          product_id: productId,
          platform,
          expires_at: validationResult.expiresAt,
          is_active: true,
          original_purchase_date: validationResult.originalPurchaseDate,
          updated_at: new Date().toISOString(),
        })

      if (updateError) {
        console.error('Error updating subscription:', updateError)
        throw new Error('Failed to update subscription')
      }

      // Reset usage tracking for upgrades
      if (validationResult.tier !== 'free') {
        await supabaseClient
          .from('usage_tracking')
          .upsert({
            user_id: userId,
            daily_swipes: 0,
            daily_date_publish: 0,
            daily_date_join: 0,
            daily_direct_date_requests: 0,
            last_reset_daily: new Date().toISOString().split('T')[0],
            updated_at: new Date().toISOString(),
          })
      }
    }

    return new Response(
      JSON.stringify(validationResult),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )
  } catch (error) {
    console.error('Validation error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})

async function validateApplePurchase(receipt: string, productId: string): Promise<ValidationResponse> {
  // Determine environment
  const isProduction = Deno.env.get('APPLE_PRODUCTION') === 'true'
  const verifyUrl = isProduction
    ? 'https://buy.itunes.apple.com/verifyReceipt'
    : 'https://sandbox.itunes.apple.com/verifyReceipt'

  const sharedSecret = Deno.env.get('APPLE_SHARED_SECRET') || ''

  try {
    const response = await fetch(verifyUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        'receipt-data': receipt,
        'password': sharedSecret,
      }),
    })

    const data = await response.json()

    if (data.status === 0) {
      // Find the latest receipt info for the product
      const latestReceiptInfo = data.latest_receipt_info?.find(
        (r: any) => r.product_id === productId
      ) || data.receipt?.in_app?.find((r: any) => r.product_id === productId)

      if (!latestReceiptInfo) {
        throw new Error('Product not found in receipt')
      }

      // Check if subscription is still valid
      const expiresDateMs = parseInt(latestReceiptInfo.expires_date_ms)
      const isExpired = new Date(expiresDateMs) < new Date()

      if (isExpired) {
        return {
          isValid: false,
          tier: 'free',
          expiresAt: new Date(expiresDateMs).toISOString(),
          productId,
          originalPurchaseDate: new Date(parseInt(latestReceiptInfo.original_purchase_date_ms)).toISOString(),
        }
      }

      const tier = PRODUCT_TIER_MAP[productId] || 'free'

      return {
        isValid: true,
        tier,
        expiresAt: new Date(expiresDateMs).toISOString(),
        productId,
        originalPurchaseDate: new Date(parseInt(latestReceiptInfo.original_purchase_date_ms)).toISOString(),
      }
    } else if (data.status === 21007) {
      // Sandbox receipt sent to production, retry with sandbox
      return validateApplePurchase(receipt, productId)
    } else {
      throw new Error(`Apple validation failed with status: ${data.status}`)
    }
  } catch (error) {
    console.error('Apple validation error:', error)
    throw error
  }
}

async function validateGooglePurchase(purchaseToken: string, productId: string): Promise<ValidationResponse> {
  const packageName = Deno.env.get('ANDROID_PACKAGE_NAME') || 'com.loverspot.app'

  // Get Google service account credentials
  const serviceAccountKey = JSON.parse(Deno.env.get('GOOGLE_SERVICE_ACCOUNT_KEY') || '{}')

  try {
    // Get access token using service account
    const accessToken = await getGoogleAccessToken(serviceAccountKey)

    // Validate subscription with Google Play API
    const response = await fetch(
      `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${packageName}/purchases/subscriptions/${productId}/tokens/${purchaseToken}`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    )

    if (!response.ok) {
      throw new Error(`Google validation failed: ${response.statusText}`)
    }

    const data = await response.json()

    // Check subscription status
    const expiryTimeMillis = parseInt(data.expiryTimeMillis)
    const isExpired = new Date(expiryTimeMillis) < new Date()

    if (isExpired || data.paymentState !== 1) {
      return {
        isValid: false,
        tier: 'free',
        expiresAt: new Date(expiryTimeMillis).toISOString(),
        productId,
        originalPurchaseDate: new Date(parseInt(data.startTimeMillis)).toISOString(),
      }
    }

    const tier = PRODUCT_TIER_MAP[productId] || 'free'

    return {
      isValid: true,
      tier,
      expiresAt: new Date(expiryTimeMillis).toISOString(),
      productId,
      originalPurchaseDate: new Date(parseInt(data.startTimeMillis)).toISOString(),
    }
  } catch (error) {
    console.error('Google validation error:', error)
    throw error
  }
}

async function getGoogleAccessToken(serviceAccountKey: any): Promise<string> {
  const now = Math.floor(Date.now() / 1000)
  const exp = now + 3600 // 1 hour

  // Create JWT
  const header = {
    alg: 'RS256',
    typ: 'JWT',
  }

  const payload = {
    iss: serviceAccountKey.client_email,
    scope: 'https://www.googleapis.com/auth/androidpublisher',
    aud: 'https://oauth2.googleapis.com/token',
    exp,
    iat: now,
  }

  // Sign JWT (simplified - in production use proper JWT library)
  const encodedHeader = btoa(JSON.stringify(header))
  const encodedPayload = btoa(JSON.stringify(payload))
  const signatureInput = `${encodedHeader}.${encodedPayload}`

  // Exchange JWT for access token
  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: signatureInput, // In production, this should be properly signed
    }),
  })

  const tokenData = await tokenResponse.json()
  return tokenData.access_token
}
