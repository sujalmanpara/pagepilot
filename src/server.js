const path = require('path');
const fs = require('fs');
const { randomUUID } = require('crypto');
const Fastify = require('fastify');
const fastifyStatic = require('@fastify/static');
const fastifyFormBody = require('@fastify/formbody');
const fastifyCors = require('@fastify/cors');
const { TEMPLATES } = require('./templates');

const app = Fastify({ logger: false });

// Config
const PORT = process.env.PORT || 3456;
const HOST = '0.0.0.0';
const GENERATED_DIR = path.join(__dirname, '..', 'generated');
const STRIPE_SECRET = process.env.STRIPE_SECRET_KEY || '';
const STRIPE_PRICE_ID = process.env.STRIPE_PRICE_ID || '';
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

// Ensure generated dir exists
if (!fs.existsSync(GENERATED_DIR)) fs.mkdirSync(GENERATED_DIR, { recursive: true });

// Plugins
app.register(fastifyCors, { origin: true });
app.register(fastifyFormBody);
app.register(fastifyStatic, {
  root: path.join(__dirname, '..', 'public'),
  prefix: '/',
});

// Serve generated pages
app.register(fastifyStatic, {
  root: GENERATED_DIR,
  prefix: '/preview/',
  decorateReply: false,
});

// In-memory store (will add persistence later)
const pages = new Map(); // id -> { id, productName, template, html, paid, created, email }

// ============ API ROUTES ============

// List templates
app.get('/api/templates', async () => {
  const list = Object.entries(TEMPLATES).map(([key, t]) => ({
    id: key,
    name: t.name,
    description: t.description,
  }));
  return { templates: list };
});

// Generate a page (free — creates preview)
app.post('/api/generate', async (request, reply) => {
  const { productName, description, template, ctaText, ctaUrl, email } = request.body || {};

  if (!productName || !description) {
    return reply.code(400).send({ error: 'productName and description are required' });
  }

  const templateKey = template && TEMPLATES[template] ? template : 'modern';
  const tmpl = TEMPLATES[templateKey];

  const html = tmpl.generate({
    productName,
    description,
    ctaText: ctaText || 'Get Started',
    ctaUrl: ctaUrl || '#',
    email,
  });

  const id = randomUUID().split('-')[0]; // short id
  const filename = `${id}.html`;

  // Save to disk
  fs.writeFileSync(path.join(GENERATED_DIR, filename), html);

  // Store metadata
  pages.set(id, {
    id,
    productName,
    template: templateKey,
    paid: false,
    created: new Date().toISOString(),
    email: email || null,
  });

  // Also persist metadata to JSON
  persistPages();

  return {
    id,
    previewUrl: `${BASE_URL}/preview/${filename}`,
    downloadUrl: null, // only after payment
    message: 'Page generated! Preview is live. Pay $5 to download the HTML file.',
  };
});

// Get page info
app.get('/api/page/:id', async (request, reply) => {
  const { id } = request.params;
  const page = pages.get(id);
  if (!page) return reply.code(404).send({ error: 'Page not found' });

  return {
    ...page,
    previewUrl: `${BASE_URL}/preview/${id}.html`,
    downloadUrl: page.paid ? `${BASE_URL}/api/download/${id}` : null,
  };
});

// Download page (only if paid)
app.get('/api/download/:id', async (request, reply) => {
  const { id } = request.params;
  const page = pages.get(id);
  if (!page) return reply.code(404).send({ error: 'Page not found' });
  if (!page.paid) return reply.code(402).send({ error: 'Payment required. Complete checkout first.' });

  const filePath = path.join(GENERATED_DIR, `${id}.html`);
  if (!fs.existsSync(filePath)) return reply.code(404).send({ error: 'File not found' });

  return reply
    .header('Content-Type', 'text/html')
    .header('Content-Disposition', `attachment; filename="${page.productName.replace(/[^a-z0-9]/gi, '-')}-landing-page.html"`)
    .send(fs.readFileSync(filePath));
});

// Create Stripe checkout session
app.post('/api/checkout/:id', async (request, reply) => {
  const { id } = request.params;
  const page = pages.get(id);
  if (!page) return reply.code(404).send({ error: 'Page not found' });
  if (page.paid) return reply.send({ alreadyPaid: true, downloadUrl: `${BASE_URL}/api/download/${id}` });

  if (!STRIPE_SECRET) {
    // No Stripe configured — mark as paid for testing
    page.paid = true;
    persistPages();
    return reply.send({
      message: 'Payment system not configured yet. Page unlocked for free (beta)!',
      downloadUrl: `${BASE_URL}/api/download/${id}`,
    });
  }

  try {
    const stripe = require('stripe')(STRIPE_SECRET);
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `PagePilot Landing Page — ${page.productName}`,
              description: 'Download your custom landing page HTML',
            },
            unit_amount: 500, // $5.00
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${BASE_URL}/success.html?id=${id}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${BASE_URL}/cancel.html?id=${id}`,
      metadata: { pageId: id },
    });

    return { checkoutUrl: session.url };
  } catch (err) {
    return reply.code(500).send({ error: 'Failed to create checkout session', details: err.message });
  }
});

// Stripe webhook
app.post('/api/webhook/stripe', async (request, reply) => {
  if (!STRIPE_SECRET) return reply.code(200).send({ ok: true });

  try {
    const stripe = require('stripe')(STRIPE_SECRET);
    const event = request.body;

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const pageId = session.metadata?.pageId;
      if (pageId && pages.has(pageId)) {
        pages.get(pageId).paid = true;
        persistPages();
        console.log(`[PAYMENT] Page ${pageId} unlocked!`);
      }
    }

    return { received: true };
  } catch (err) {
    console.error('Webhook error:', err);
    return reply.code(400).send({ error: err.message });
  }
});

// Verify payment (called from success page)
app.get('/api/verify-payment/:id', async (request, reply) => {
  const { id } = request.params;
  const page = pages.get(id);
  if (!page) return reply.code(404).send({ error: 'Page not found' });

  if (!STRIPE_SECRET) {
    page.paid = true;
    persistPages();
    return { paid: true };
  }

  const sessionId = request.query.session_id;
  if (!sessionId) return reply.code(400).send({ error: 'Missing session_id' });

  try {
    const stripe = require('stripe')(STRIPE_SECRET);
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status === 'paid') {
      page.paid = true;
      persistPages();
      return { paid: true };
    }
    return { paid: false };
  } catch (err) {
    return reply.code(500).send({ error: err.message });
  }
});

// Stats (for me)
app.get('/api/stats', async () => {
  const allPages = Array.from(pages.values());
  return {
    totalPages: allPages.length,
    paidPages: allPages.filter((p) => p.paid).length,
    revenue: allPages.filter((p) => p.paid).length * 5,
    recentPages: allPages.slice(-10).reverse(),
  };
});

// ============ PERSISTENCE ============
const PAGES_FILE = path.join(__dirname, '..', 'data', 'pages.json');

function persistPages() {
  const dir = path.dirname(PAGES_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const data = Object.fromEntries(pages);
  fs.writeFileSync(PAGES_FILE, JSON.stringify(data, null, 2));
}

function loadPages() {
  if (fs.existsSync(PAGES_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(PAGES_FILE, 'utf-8'));
      for (const [k, v] of Object.entries(data)) {
        pages.set(k, v);
      }
      console.log(`Loaded ${pages.size} pages from disk`);
    } catch (e) {
      console.error('Failed to load pages:', e.message);
    }
  }
}

// ============ START ============
async function start() {
  loadPages();
  await app.listen({ port: PORT, host: HOST });
  console.log(`🚀 PagePilot running at http://${HOST}:${PORT}`);
  console.log(`   Public URL: ${BASE_URL}`);
  console.log(`   Pages stored: ${pages.size}`);
  console.log(`   Stripe: ${STRIPE_SECRET ? 'configured' : 'NOT configured (beta mode)'}`);
}

start().catch((err) => {
  console.error('Failed to start:', err);
  process.exit(1);
});
