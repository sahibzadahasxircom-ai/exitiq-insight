import { createStart, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { attachSupabaseAuth } from "@/integrations/supabase/auth-attacher";

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

// CORS middleware for widget events endpoint
const corsMiddleware = createMiddleware().server(async ({ request, next }): Promise<Response> => {
  const url = new URL(request.url);
  
  // CORS preflight for the billing webhook endpoint (browser clients / testing)
  if (url.pathname === '/api/webhook' && request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });
  }

  // Add CORS headers for widget API endpoints
  const widgetApiPaths = ['/api/widget/events', '/api/widget/config', '/api/widget/update-session'];
  if (widgetApiPaths.includes(url.pathname)) {
    // Handle OPTIONS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      });
    }

    // GET /api/widget/config - lightweight branding config for instant pre-form rendering
    if (url.pathname === '/api/widget/config' && request.method === 'GET') {
      try {
        const configCompanyId = url.searchParams.get('company_id');
        if (!configCompanyId) {
          return new Response(JSON.stringify({ success: false, error: 'Missing company_id' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
          });
        }
        const { createClient } = await import('@supabase/supabase-js');
        const supabase = createClient(process.env.VITE_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
        const { data: company, error: companyError } = await supabase
          .from("companies")
          .select("company_name, company_logo, brand_color, pre_form_style, pre_form_title, pre_form_description, button_color, button_text_color, text_color, background_style, solid_background_color, show_name_field, show_email_field, require_name, require_email")
          .eq("id", configCompanyId)
          .maybeSingle();
        if (companyError) console.error("Widget config fetch error:", companyError);
        return new Response(JSON.stringify({ success: true, config: company || null }), {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Cache-Control': 'public, max-age=300, s-maxage=300',
          },
        });
      } catch (error) {
        console.error("Widget config error:", error);
        return new Response(JSON.stringify({ success: false, config: null }), {
          status: 200,
          headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        });
      }
    }

    // POST /api/widget/update-session - attach name/email to an existing interview session
    if (url.pathname === '/api/widget/update-session' && request.method === 'POST') {
      try {
        const updateBody = await request.json();
        const sessionId = updateBody.session_id || updateBody.sessionId;
        if (!sessionId) {
          return new Response(JSON.stringify({ success: false, error: 'Missing session_id' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
          });
        }
        const customerName = typeof updateBody.customer_name === 'string' ? updateBody.customer_name.trim() : '';
        const customerEmail = typeof updateBody.customer_email === 'string' ? updateBody.customer_email.trim() : '';
        const { createClient } = await import('@supabase/supabase-js');
        const supabase = createClient(process.env.VITE_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
        const { error: updateError } = await supabase
          .from("interview_sessions")
          .update({
            customer_name: customerName || "Anonymous",
            customer_email: customerEmail || null,
          })
          .eq("id", sessionId);
        if (updateError) {
          console.error("Widget update-session error:", updateError);
          return new Response(JSON.stringify({ success: false, error: 'Update failed' }), {
            status: 200,
            headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
          });
        }
        return new Response(JSON.stringify({ success: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        });
      } catch (error) {
        console.error("Widget update-session error:", error);
        return new Response(JSON.stringify({ success: false, error: 'Internal server error' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        });
      }
    }

    // Handle POST requests to /api/widget/events
    if (url.pathname === '/api/widget/events' && request.method === 'POST') {
      try {
        const body = await request.json();
        
        // Direct Supabase call (avoiding server function context issue)
        const { createClient } = await import('@supabase/supabase-js');
        const supabaseUrl = process.env.VITE_SUPABASE_URL!;
        const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
        const supabase = createClient(supabaseUrl, supabaseServiceKey);
        
        // Verify company exists (single fetch, reused later for session creation)
        const { data: company, error: companyError } = await supabase
          .from("companies")
          .select("id, company_name, company_logo, brand_color, pre_form_style, pre_form_title, pre_form_description, button_color, button_text_color, text_color, background_style, solid_background_color, show_name_field, show_email_field, require_name, require_email")
          .eq("id", body.company_id)
          .single();
        
        if (companyError || !company) {
          return new Response(JSON.stringify({ success: false, error: "Invalid company ID" }), {
            status: 200,
            headers: {
              'Content-Type': 'application/json',
              'Access-Control-Allow-Origin': '*',
            },
          });
        }
        
        // Log the event
        console.log("Widget event received:", {
          company_id: body.company_id,
          event_name: body.event_name,
          timestamp: body.timestamp,
          url: body.url,
        });
        
        // Store the event in the database (non-blocking, awaited before response)
        const storeEventPromise = supabase
          .from("widget_events")
          .insert({
            company_id: body.company_id,
            event_name: body.event_name,
            event_data: body.event_data || {},
            timestamp: body.timestamp || new Date().toISOString(),
            url: body.url,
            user_agent: body.user_agent,
          })
          .then(({ error: insertError }) => {
            if (insertError) {
              console.error("Failed to store widget event:", insertError);
            }
          });
        
        // If this is a SignOut, CancelSubscription, or DeleteAccount event, create an interview session
        const isExitEvent = body.event_name === "SignOut" || body.event_name === "CancelSubscription" || body.event_name === "DeleteAccount";
        let interviewSessionId = null;
        let usageTaskPromise: Promise<void> = Promise.resolve();

        if (isExitEvent) {
          console.log(`${body.event_name} event detected, creating new interview session`);
          
          try {
            // Check if company has reached their plan limit
            const now = new Date();
            const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
            const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
            
            // Fetch subscription/plan and current usage in parallel
            const [subscriptionResult, usageResult] = await Promise.all([
              supabase
                .from("company_subscriptions")
                .select(`
                  *,
                  pricing_plans (*)
                `)
                .eq("company_id", body.company_id)
                .single(),
              supabase
                .from("usage_records")
                .select("*")
                .eq("company_id", body.company_id)
                .gte("period_start", monthStart.toISOString())
                .lte("period_end", monthEnd.toISOString())
                .single(),
            ]);

            const subscription = subscriptionResult.data;
            const usage = usageResult.data;
            const plan = subscription?.pricing_plans;
            const limit = plan?.monthly_interview_limit || 5;
            const currentUsage = usage?.interviews_count || 0;
            
            // Custom plans have no limit
            if (!plan?.is_custom && currentUsage >= limit) {
              console.log(`Company ${body.company_id} has reached monthly limit (${limit} interviews)`);
              return new Response(JSON.stringify({ 
                success: false, 
                error: "limit_reached",
                message: "Monthly interview limit reached. Please upgrade your plan.",
                currentUsage,
                limit,
                planName: plan?.name || "Free"
              }), {
                status: 200,
                headers: {
                  'Content-Type': 'application/json',
                  'Access-Control-Allow-Origin': '*',
                },
              });
            }
            
            // Always create a new interview session for each event
            console.log("Creating new interview session for company:", body.company_id);
            console.log("Company verified:", company);
            
            const { data: newSession, error: sessionError } = await supabase
              .from("interview_sessions")
              .insert({
                company_id: body.company_id,
                customer_name: "Widget User",
                customer_email: "widget@example.com",
                interview_status: "active",
                interview_progress: "started",
                source_url: body.url,
              })
              .select("id")
              .single();
            
            if (sessionError) {
              console.error("Failed to create interview session:", sessionError);
              console.error("Session error details:", JSON.stringify(sessionError));
            } else if (newSession) {
              interviewSessionId = newSession.id;
              console.log("Created new interview session:", interviewSessionId);
              
              // Increment usage (runs in parallel with status updates below)
              usageTaskPromise = (async () => {
                try {
                  if (!usage) {
                    // Create new usage record
                    await supabase
                      .from("usage_records")
                      .insert({
                        company_id: body.company_id,
                        subscription_id: subscription?.id,
                        period_start: monthStart.toISOString(),
                        period_end: monthEnd.toISOString(),
                        interviews_count: 1,
                      });
                  } else {
                    // Increment existing usage
                    await supabase
                      .from("usage_records")
                      .update({
                        interviews_count: usage.interviews_count + 1,
                        updated_at: new Date().toISOString(),
                      })
                      .eq("id", usage.id);
                  }
                } catch (usageError) {
                  console.error("Failed to update usage:", usageError);
                }
              })();
            }
          } catch (sessionCreationError) {
            console.error("Error creating interview session:", sessionCreationError);
          }
        }

        // Update company/integration status, store event, and increment usage — all in parallel
        const statusTimestamp = new Date().toISOString();
        await Promise.all([
          storeEventPromise,
          usageTaskPromise,
          supabase
            .from("companies")
            .update({
              last_event_at: statusTimestamp,
              integration_status: "listening_for_events",
            })
            .eq("id", body.company_id)
            .then(({ error: updateError }) => {
              if (updateError) {
                console.error("Failed to update company integration status:", updateError);
              }
            }),
          supabase
            .from("integrations")
            .upsert({
              company_id: body.company_id,
              integration_type: "javascript",
              status: "connected",
              integration_status: "listening_for_events",
              last_event_at: statusTimestamp,
              updated_at: statusTimestamp,
            }, { onConflict: "company_id,integration_type" })
            .then(({ error: integrationUpdateError }) => {
              if (integrationUpdateError) {
                console.error("Failed to update widget integration status:", integrationUpdateError);
              }
            }),
        ]);
        
        // Branding payload so the widget can brand the pre-form even if config prefetch failed
        const brandingPayload = company ? {
          company_name: company.company_name,
          company_logo: company.company_logo,
          brand_color: company.brand_color,
          pre_form_style: company.pre_form_style,
          pre_form_title: company.pre_form_title,
          pre_form_description: company.pre_form_description,
          button_color: company.button_color,
          button_text_color: company.button_text_color,
          text_color: company.text_color,
          background_style: company.background_style,
          solid_background_color: company.solid_background_color,
          show_name_field: company.show_name_field,
          show_email_field: company.show_email_field,
          require_name: company.require_name,
          require_email: company.require_email,
        } : null;

        console.log("Returning response with interviewSessionId:", interviewSessionId);
        return new Response(JSON.stringify({ 
          success: true, 
          interviewSessionId: interviewSessionId,
          config: brandingPayload
        }), {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
          },
        });
      } catch (error) {
        console.error("Widget event error:", error);
        return new Response(JSON.stringify({ success: false, error: "Internal server error", interviewSessionId: null }), {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
        });
      }
    }
    
    return new Response('Method Not Allowed', { status: 405, headers: { 'Access-Control-Allow-Origin': '*' } });
  }

  // Handle webhook events from billing platforms
  if (url.pathname === '/api/webhook') {
    if (request.method === 'POST') {
      try {
        const body = await request.json();
        
        // Browser clients (Origin/Referer/Sec-Fetch headers) get an HTML redirect
        // page to the pre-form/interview; server-to-server callers get JSON
        const wantsHtml = Boolean(
          request.headers.get('origin') ||
          request.headers.get('referer') ||
          request.headers.get('sec-fetch-mode')
        );
        
        const { createClient } = await import('@supabase/supabase-js');
        const supabaseUrl = process.env.VITE_SUPABASE_URL!;
        const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        // Extract company_id from webhook URL query parameter
        const companyId = url.searchParams.get('company_id');
        
        if (!companyId) {
          return new Response(JSON.stringify({ success: false, error: "Missing company_id" }), {
            status: 400,
            headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
          });
        }

        // Verify company exists
        const { data: company, error: companyError } = await supabase
          .from("companies")
          .select("id, webhook_secret, company_name, company_logo, brand_color")
          .eq("id", companyId)
          .single();
        
        if (companyError || !company) {
          return new Response(JSON.stringify({ success: false, error: "Invalid company ID" }), {
            status: 200,
            headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
          });
        }

        // Branded HTML page helper for browser-based webhook calls
        const brandColor = company.brand_color || '#2563eb';
        const companyName = company.company_name || 'LeaveFix';
        const companyLogo = company.company_logo || null;
        const htmlPage = (title: string, message: string, targetUrl: string | null, status = 200) => {
          const headBits = targetUrl
            ? `<meta http-equiv="refresh" content="1;url=${targetUrl}"><script>setTimeout(function(){window.location.href=${JSON.stringify(targetUrl)}},800);</script>`
            : '';
          const btn = targetUrl
            ? `<a class="btn" href="${targetUrl}" style="background:${brandColor}">Continue to interview</a>`
            : '';
          const fallback = targetUrl
            ? `<p style="margin-top:16px;font-size:12px"><a href="${targetUrl}" style="color:#6b7280">Click here if you are not redirected automatically</a></p>`
            : '';
          return new Response(`<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${companyName}</title>${headBits}
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;color:#1f2937}.card{background:#fff;border-radius:16px;padding:40px;max-width:420px;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.08)}.logo{max-height:44px;max-width:160px;margin-bottom:16px}h1{font-size:20px;margin:0 0 8px}p{color:#6b7280;font-size:14px;margin:0 0 20px;line-height:1.5}.btn{display:inline-block;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600;font-size:15px}</style>
</head><body><div class="card">${companyLogo ? `<img class="logo" src="${companyLogo}" alt="${companyName}">` : ''}<h1>${title}</h1><p>${message}</p>${btn}${fallback}</div></body></html>`, {
            status,
            headers: { 'Content-Type': 'text/html; charset=utf-8', 'Access-Control-Allow-Origin': '*' },
          });
        };

        // Log the webhook event
        console.log("Webhook event received:", {
          company_id: companyId,
          event_type: body.type || body.event_type,
          timestamp: new Date().toISOString(),
        });

        // Create interview session for cancellation events
        let interviewSessionId = null;
        const eventType = body.type || body.event_type || '';
        
        if (eventType.toLowerCase().includes('cancel') || eventType.toLowerCase().includes('delete')) {
          console.log("Cancellation event detected, creating interview session");
          
          // Check if company has reached their plan limit
          const now = new Date();
          const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
          const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
          
          // Get company subscription
          const { data: subscription, error: subError } = await supabase
            .from("company_subscriptions")
            .select(`
              *,
              pricing_plans (*)
            `)
            .eq("company_id", companyId)
            .single();
          
          const plan = subscription?.pricing_plans;
          const limit = plan?.monthly_interview_limit || 5;
          
          // Custom plans have no limit
          if (!plan?.is_custom && limit !== null) {
            // Get current month usage
            const { data: usage, error: usageError } = await supabase
              .from("usage_records")
              .select("*")
              .eq("company_id", companyId)
              .gte("period_start", monthStart.toISOString())
              .lte("period_end", monthEnd.toISOString())
              .single();
            
            const currentUsage = usage?.interviews_count || 0;
            
            if (currentUsage >= limit) {
              console.log(`Company ${companyId} has reached monthly limit (${limit} interviews)`);
              if (wantsHtml) {
                return htmlPage('Limit Reached', 'Monthly interview limit reached. Please upgrade your plan to continue.', null);
              }
              return new Response(JSON.stringify({ 
                success: false, 
                error: "limit_reached",
                message: "Monthly interview limit reached. Please upgrade your plan.",
                currentUsage,
                limit,
                planName: plan?.name || "Free"
              }), {
                status: 200,
                headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
              });
            }
          }
          
          const { data: newSession, error: sessionError } = await supabase
            .from("interview_sessions")
            .insert({
              company_id: companyId,
              customer_name: body.data?.customer_name || "Webhook User",
              customer_email: body.data?.customer_email || "webhook@example.com",
              interview_status: "active",
              interview_progress: "started",
              source_url: body.data?.url || "webhook",
            })
            .select("id")
            .single();
          
          if (sessionError) {
            console.error("Failed to create interview session:", sessionError);
          } else {
            interviewSessionId = newSession.id;
            console.log("Created interview session from webhook:", interviewSessionId);
            
            // Increment usage
            const { error: usageError } = await supabase
              .from("usage_records")
              .select("*")
              .eq("company_id", companyId)
              .gte("period_start", monthStart.toISOString())
              .lte("period_end", monthEnd.toISOString())
              .single();
            
            if (usageError || !usage) {
              // Create new usage record
              await supabase
                .from("usage_records")
                .insert({
                  company_id: companyId,
                  subscription_id: subscription?.id,
                  period_start: monthStart.toISOString(),
                  period_end: monthEnd.toISOString(),
                  interviews_count: 1,
                });
            } else {
              // Increment existing usage
              await supabase
                .from("usage_records")
                .update({
                  interviews_count: usage.interviews_count + 1,
                  updated_at: new Date().toISOString(),
                })
                .eq("id", usage.id);
            }
          }
        }

        // Update company integration status and last event timestamp
        const { error: updateError } = await supabase
          .from("companies")
          .update({
            last_event_at: new Date().toISOString(),
            integration_status: "listening_for_events",
          })
          .eq("id", companyId);

        if (updateError) {
          console.error("Failed to update company integration status:", updateError);
        }

        // Upsert the webhook integration row so per-type last_event_at is always recorded
        const webhookTimestamp = new Date().toISOString();
        const { error: integrationUpdateError } = await supabase
          .from("integrations")
          .upsert({
            company_id: companyId,
            integration_type: "webhook",
            status: "connected",
            integration_status: "listening_for_events",
            last_event_at: webhookTimestamp,
            updated_at: webhookTimestamp,
          }, { onConflict: "company_id,integration_type" });

        if (integrationUpdateError) {
          console.error("Failed to update webhook integration status:", integrationUpdateError);
        }

        // Browser clients get redirected to the branded pre-form (or straight
        // to the interview when the payload already has a real customer email)
        if (wantsHtml) {
          if (interviewSessionId) {
            const hasCustomerEmail = Boolean(body.data?.customer_email);
            const target = hasCustomerEmail
              ? `${url.origin}/interview/${interviewSessionId}`
              : `${url.origin}/pre-form/${interviewSessionId}`;
            return htmlPage(
              'Continue to your exit interview',
              'Thanks for letting us know. Please share a few quick thoughts to help us improve.',
              target
            );
          }
          return htmlPage('Event Received', 'Thanks — we received your event.', null);
        }

        return new Response(JSON.stringify({ 
          success: true, 
          interviewSessionId: interviewSessionId 
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        });
      } catch (error) {
        console.error("Webhook error:", error);
        return new Response(JSON.stringify({ success: false, error: "Internal server error" }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        });
      }
    }
    
    return new Response('Method Not Allowed', { status: 405, headers: { 'Access-Control-Allow-Origin': '*' } });
  }
  
  return await next();
});

// Paddle webhook handler
const paddleWebhookMiddleware = createMiddleware().server(async ({ request, next }): Promise<Response> => {
  const url = new URL(request.url);
  
  if (url.pathname === '/api/paddle/webhook') {
    if (request.method === 'POST') {
      try {
        const rawBody = await request.text();
        const signature = request.headers.get('paddle-signature');
        
        const webhookSecret = process.env.PADDLE_WEBHOOK_SECRET;
        if (!webhookSecret) {
          console.error('PADDLE_WEBHOOK_SECRET not set');
          return new Response(JSON.stringify({ error: 'Webhook secret not configured' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
          });
        }
        
        // Import Paddle SDK for webhook verification
        const { initializeSdk } = await import('@paddle/paddle-node-sdk');
        
        const paddle = initializeSdk({
          apiKey: process.env.PADDLE_API_KEY,
          environment: process.env.PADDLE_ENVIRONMENT === 'production' ? 'production' : 'sandbox',
        });
        
        // Verify webhook signature
        let eventData;
        try {
          eventData = paddle.webhooks.unmarshal(rawBody, webhookSecret, signature);
        } catch (error) {
          console.error('Paddle webhook signature verification failed:', error);
          return new Response(JSON.stringify({ error: 'Invalid signature' }), {
            status: 401,
            headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
          });
        }
        
        console.log('Paddle webhook event received:', eventData.eventType);
        
        // Import Supabase client
        const { createClient } = await import('@supabase/supabase-js');
        const supabaseUrl = process.env.VITE_SUPABASE_URL!;
        const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
        const supabase = createClient(supabaseUrl, supabaseServiceKey);
        
        // Handle different event types
        switch (eventData.eventType) {
          case 'customer.created':
          case 'customer.updated': {
            const customerData = eventData.data;
            await supabase
              .from('companies')
              .upsert({
                id: customerData.id,
                paddle_customer_id: customerData.id,
                email: customerData.email,
                updated_at: new Date().toISOString(),
              }, {
                onConflict: 'id',
              });
            break;
          }
          
          case 'subscription.created':
          case 'subscription.updated': {
            const subscriptionData = eventData.data;
            const customerId = subscriptionData.customerId;
            
            // Find company by paddle_customer_id
            const { data: company } = await supabase
              .from('companies')
              .select('id')
              .eq('paddle_customer_id', customerId)
              .single();
            
            if (company) {
              // Update or create subscription
              await supabase
                .from('company_subscriptions')
                .upsert({
                  paddle_subscription_id: subscriptionData.id,
                  company_id: company.id,
                  paddle_customer_id: customerId,
                  paddle_price_id: subscriptionData.items[0]?.priceId,
                  paddle_product_id: subscriptionData.items[0]?.productId,
                  status: subscriptionData.status,
                  billing_cycle: subscriptionData.items[0]?.billingPeriod?.frequency === 'month' ? 'monthly' : 'yearly',
                  current_period_start: subscriptionData.currentPeriod?.startDate,
                  current_period_end: subscriptionData.currentPeriod?.endDate,
                  cancel_at_period_end: subscriptionData.scheduledChange?.action === 'cancel',
                  updated_at: new Date().toISOString(),
                }, {
                  onConflict: 'paddle_subscription_id',
                });
            }
            break;
          }
          
          case 'subscription.canceled': {
            const subscriptionData = eventData.data;
            await supabase
              .from('company_subscriptions')
              .update({
                status: 'canceled',
                updated_at: new Date().toISOString(),
              })
              .eq('paddle_subscription_id', subscriptionData.id);
            break;
          }
          
          case 'transaction.completed': {
            const transactionData = eventData.data;
            const subscriptionId = transactionData.subscriptionId;
            
            // Update subscription with transaction info
            await supabase
              .from('company_subscriptions')
              .update({
                paddle_transaction_id: transactionData.id,
                updated_at: new Date().toISOString(),
              })
              .eq('paddle_subscription_id', subscriptionId);
            break;
          }
          
          default:
            console.log('Unhandled Paddle event type:', eventData.eventType);
        }
        
        return new Response(JSON.stringify({ success: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        });
      } catch (error) {
        console.error('Paddle webhook error:', error);
        return new Response(JSON.stringify({ error: 'Internal server error' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        });
      }
    }
    
    return new Response('Method Not Allowed', { status: 405, headers: { 'Access-Control-Allow-Origin': '*' } });
  }
  
  return await next();
});

// API middleware to handle raw API handlers
// Note: Integration endpoints will be implemented as server functions instead
const apiMiddleware = createMiddleware().server(async ({ next }) => {
  return await next();
});

export const startInstance = createStart(() => ({
  functionMiddleware: [attachSupabaseAuth],
  requestMiddleware: [corsMiddleware, paddleWebhookMiddleware, apiMiddleware, errorMiddleware],
}));
