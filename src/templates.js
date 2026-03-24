// PagePilot — Landing Page Templates Engine
// Each template is a function that takes user input and returns full HTML

const TEMPLATES = {
  modern: {
    name: 'Modern Minimal',
    description: 'Clean, modern design with bold typography',
    generate: (data) => generateModern(data),
  },
  gradient: {
    name: 'Gradient Bold',
    description: 'Eye-catching gradient backgrounds with strong CTAs',
    generate: (data) => generateGradient(data),
  },
  dark: {
    name: 'Dark Professional',
    description: 'Sleek dark theme for tech products',
    generate: (data) => generateDark(data),
  },
};

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function generateFeatures(features) {
  if (!features || !features.length) return '';
  return features
    .map(
      (f) => `
      <div class="feature">
        <div class="feature-icon">${f.icon || '✨'}</div>
        <h3>${escapeHtml(f.title)}</h3>
        <p>${escapeHtml(f.description)}</p>
      </div>`
    )
    .join('\n');
}

function extractFeaturesFromDescription(description) {
  // Smart feature extraction from product description
  const sentences = description.split(/[.!?]+/).filter((s) => s.trim().length > 10);
  const icons = ['🚀', '⚡', '🎯', '💡', '🔒', '📊', '🎨', '⏱️', '🌍', '💪'];
  const features = [];

  // Generate 3-6 features from the description
  const keywords = [
    { match: /fast|quick|speed|instant/i, title: 'Lightning Fast', icon: '⚡' },
    { match: /secur|safe|protect|privat/i, title: 'Secure & Private', icon: '🔒' },
    { match: /easy|simple|intuitive/i, title: 'Dead Simple', icon: '🎯' },
    { match: /ai|smart|intellig|automat/i, title: 'AI-Powered', icon: '🤖' },
    { match: /scale|grow|enterprise/i, title: 'Built to Scale', icon: '📊' },
    { match: /design|beauti|stun/i, title: 'Beautiful Design', icon: '🎨' },
    { match: /free|open|afford/i, title: 'Affordable', icon: '💰' },
    { match: /team|collaborat|together/i, title: 'Team Ready', icon: '👥' },
    { match: /integrat|connect|api/i, title: 'Seamless Integration', icon: '🔗' },
    { match: /analytic|track|monitor|data/i, title: 'Deep Analytics', icon: '📈' },
  ];

  for (const kw of keywords) {
    if (kw.match.test(description) && features.length < 6) {
      features.push({
        icon: kw.icon,
        title: kw.title,
        description: sentences.find((s) => kw.match.test(s))?.trim() || `${kw.title} built into every aspect.`,
      });
    }
  }

  // Fill up to at least 3 features
  while (features.length < 3 && features.length < sentences.length) {
    const idx = features.length;
    features.push({
      icon: icons[idx % icons.length],
      title: `Key Benefit ${idx + 1}`,
      description: sentences[idx]?.trim() || 'Built with care and attention to detail.',
    });
  }

  // Ensure at least 3
  while (features.length < 3) {
    features.push({
      icon: icons[features.length],
      title: features.length === 0 ? 'Easy to Start' : features.length === 1 ? 'Powerful Features' : 'Built for You',
      description: 'Everything you need, nothing you don\'t.',
    });
  }

  return features;
}

function generateSubheadline(description) {
  // Create a compelling subheadline from description
  const first = description.split(/[.!?]+/)[0]?.trim();
  if (first && first.length < 120) return first;
  if (description.length < 120) return description;
  return description.substring(0, 117) + '...';
}

function generateHeadline(productName, description) {
  const words = description.toLowerCase();
  if (words.includes('save') || words.includes('time')) return `${productName} — Save Hours Every Day`;
  if (words.includes('grow') || words.includes('scale')) return `${productName} — Grow Without Limits`;
  if (words.includes('automat')) return `${productName} — Put It On Autopilot`;
  if (words.includes('build') || words.includes('creat')) return `${productName} — Build Something Amazing`;
  if (words.includes('manage') || words.includes('organiz')) return `${productName} — Stay in Control`;
  if (words.includes('sell') || words.includes('revenue')) return `${productName} — Supercharge Your Sales`;
  return `${productName} — The Smarter Way Forward`;
}

// ============ MODERN TEMPLATE ============
function generateModern(data) {
  const { productName, description, ctaText, ctaUrl, email } = data;
  const features = data.features || extractFeaturesFromDescription(description);
  const headline = data.headline || generateHeadline(productName, description);
  const subheadline = data.subheadline || generateSubheadline(description);
  const cta = ctaText || 'Get Started Free';
  const ctaLink = ctaUrl || '#';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(productName)}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1a1a2e; line-height: 1.6; }
    .hero { min-height: 90vh; display: flex; align-items: center; justify-content: center; text-align: center; padding: 2rem; background: #fafbfc; }
    .hero-content { max-width: 800px; }
    .hero h1 { font-size: clamp(2.5rem, 5vw, 4rem); font-weight: 800; margin-bottom: 1.5rem; letter-spacing: -0.03em; line-height: 1.1; }
    .hero p { font-size: 1.25rem; color: #555; margin-bottom: 2.5rem; max-width: 600px; margin-left: auto; margin-right: auto; }
    .cta-btn { display: inline-block; padding: 1rem 2.5rem; background: #0066ff; color: white; text-decoration: none; border-radius: 8px; font-size: 1.1rem; font-weight: 600; transition: all 0.2s; border: none; cursor: pointer; }
    .cta-btn:hover { background: #0052cc; transform: translateY(-2px); box-shadow: 0 8px 25px rgba(0,102,255,0.3); }
    .features { padding: 5rem 2rem; max-width: 1100px; margin: 0 auto; }
    .features h2 { text-align: center; font-size: 2rem; margin-bottom: 3rem; font-weight: 700; }
    .features-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2.5rem; }
    .feature { padding: 2rem; border-radius: 12px; border: 1px solid #eee; transition: all 0.2s; }
    .feature:hover { border-color: #0066ff; box-shadow: 0 4px 20px rgba(0,0,0,0.05); }
    .feature-icon { font-size: 2rem; margin-bottom: 1rem; }
    .feature h3 { font-size: 1.2rem; margin-bottom: 0.5rem; font-weight: 700; }
    .feature p { color: #666; font-size: 0.95rem; }
    .cta-section { text-align: center; padding: 5rem 2rem; background: #f0f4ff; }
    .cta-section h2 { font-size: 2rem; margin-bottom: 1rem; font-weight: 700; }
    .cta-section p { color: #555; margin-bottom: 2rem; font-size: 1.1rem; }
    footer { text-align: center; padding: 2rem; color: #999; font-size: 0.85rem; }
    footer a { color: #0066ff; text-decoration: none; }
    @media (max-width: 768px) {
      .features-grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <section class="hero">
    <div class="hero-content">
      <h1>${escapeHtml(headline)}</h1>
      <p>${escapeHtml(subheadline)}</p>
      <a href="${escapeHtml(ctaLink)}" class="cta-btn">${escapeHtml(cta)}</a>
    </div>
  </section>

  <section class="features">
    <h2>Why ${escapeHtml(productName)}?</h2>
    <div class="features-grid">
      ${generateFeatures(features)}
    </div>
  </section>

  <section class="cta-section">
    <h2>Ready to get started?</h2>
    <p>Join thousands who already use ${escapeHtml(productName)}.</p>
    <a href="${escapeHtml(ctaLink)}" class="cta-btn">${escapeHtml(cta)}</a>
  </section>

  <footer>
    <p>&copy; ${new Date().getFullYear()} ${escapeHtml(productName)}. All rights reserved.</p>
    <p style="margin-top: 0.5rem;">Made with <a href="https://pagepilot.site" target="_blank">PagePilot</a></p>
  </footer>
</body>
</html>`;
}

// ============ GRADIENT TEMPLATE ============
function generateGradient(data) {
  const { productName, description, ctaText, ctaUrl } = data;
  const features = data.features || extractFeaturesFromDescription(description);
  const headline = data.headline || generateHeadline(productName, description);
  const subheadline = data.subheadline || generateSubheadline(description);
  const cta = ctaText || 'Get Started Free';
  const ctaLink = ctaUrl || '#';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(productName)}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #fff; line-height: 1.6; }
    .hero { min-height: 100vh; display: flex; align-items: center; justify-content: center; text-align: center; padding: 2rem; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
    .hero-content { max-width: 800px; }
    .hero h1 { font-size: clamp(2.5rem, 5vw, 4.5rem); font-weight: 800; margin-bottom: 1.5rem; letter-spacing: -0.03em; line-height: 1.1; text-shadow: 0 2px 20px rgba(0,0,0,0.2); }
    .hero p { font-size: 1.3rem; opacity: 0.9; margin-bottom: 2.5rem; max-width: 600px; margin-left: auto; margin-right: auto; }
    .cta-btn { display: inline-block; padding: 1rem 2.5rem; background: #fff; color: #764ba2; text-decoration: none; border-radius: 50px; font-size: 1.1rem; font-weight: 700; transition: all 0.3s; border: none; cursor: pointer; }
    .cta-btn:hover { transform: translateY(-3px); box-shadow: 0 10px 40px rgba(0,0,0,0.2); }
    .features { padding: 5rem 2rem; max-width: 1100px; margin: 0 auto; color: #1a1a2e; }
    .features h2 { text-align: center; font-size: 2.2rem; margin-bottom: 3rem; font-weight: 700; }
    .features-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2.5rem; }
    .feature { padding: 2rem; border-radius: 16px; background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); transition: all 0.3s; }
    .feature:hover { transform: translateY(-5px); box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
    .feature-icon { font-size: 2.5rem; margin-bottom: 1rem; }
    .feature h3 { font-size: 1.2rem; margin-bottom: 0.5rem; font-weight: 700; }
    .feature p { color: #555; font-size: 0.95rem; }
    .cta-section { text-align: center; padding: 5rem 2rem; background: linear-gradient(135deg, #764ba2 0%, #667eea 100%); }
    .cta-section h2 { font-size: 2.2rem; margin-bottom: 1rem; font-weight: 700; }
    .cta-section p { opacity: 0.9; margin-bottom: 2rem; font-size: 1.1rem; }
    footer { text-align: center; padding: 2rem; background: #1a1a2e; color: rgba(255,255,255,0.6); font-size: 0.85rem; }
    footer a { color: #667eea; text-decoration: none; }
    @media (max-width: 768px) { .features-grid { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <section class="hero">
    <div class="hero-content">
      <h1>${escapeHtml(headline)}</h1>
      <p>${escapeHtml(subheadline)}</p>
      <a href="${escapeHtml(ctaLink)}" class="cta-btn">${escapeHtml(cta)}</a>
    </div>
  </section>

  <section class="features">
    <h2>Why ${escapeHtml(productName)}?</h2>
    <div class="features-grid">
      ${generateFeatures(features)}
    </div>
  </section>

  <section class="cta-section">
    <h2>Start building today</h2>
    <p>Join the makers who ship faster with ${escapeHtml(productName)}.</p>
    <a href="${escapeHtml(ctaLink)}" class="cta-btn">${escapeHtml(cta)}</a>
  </section>

  <footer>
    <p>&copy; ${new Date().getFullYear()} ${escapeHtml(productName)}. All rights reserved.</p>
    <p style="margin-top: 0.5rem;">Made with <a href="https://pagepilot.site" target="_blank">PagePilot</a></p>
  </footer>
</body>
</html>`;
}

// ============ DARK TEMPLATE ============
function generateDark(data) {
  const { productName, description, ctaText, ctaUrl } = data;
  const features = data.features || extractFeaturesFromDescription(description);
  const headline = data.headline || generateHeadline(productName, description);
  const subheadline = data.subheadline || generateSubheadline(description);
  const cta = ctaText || 'Get Started Free';
  const ctaLink = ctaUrl || '#';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(productName)}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #e0e0e0; line-height: 1.6; background: #0a0a0a; }
    .hero { min-height: 90vh; display: flex; align-items: center; justify-content: center; text-align: center; padding: 2rem; background: radial-gradient(ellipse at top, #1a1a2e 0%, #0a0a0a 70%); }
    .hero-content { max-width: 800px; }
    .hero h1 { font-size: clamp(2.5rem, 5vw, 4rem); font-weight: 800; margin-bottom: 1.5rem; letter-spacing: -0.03em; line-height: 1.1; color: #fff; }
    .hero p { font-size: 1.25rem; color: #888; margin-bottom: 2.5rem; max-width: 600px; margin-left: auto; margin-right: auto; }
    .cta-btn { display: inline-block; padding: 1rem 2.5rem; background: #00d4aa; color: #0a0a0a; text-decoration: none; border-radius: 8px; font-size: 1.1rem; font-weight: 700; transition: all 0.2s; border: none; cursor: pointer; }
    .cta-btn:hover { background: #00f5c4; transform: translateY(-2px); box-shadow: 0 8px 25px rgba(0,212,170,0.3); }
    .features { padding: 5rem 2rem; max-width: 1100px; margin: 0 auto; }
    .features h2 { text-align: center; font-size: 2rem; margin-bottom: 3rem; font-weight: 700; color: #fff; }
    .features-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2.5rem; }
    .feature { padding: 2rem; border-radius: 12px; border: 1px solid #222; background: #111; transition: all 0.2s; }
    .feature:hover { border-color: #00d4aa; box-shadow: 0 4px 20px rgba(0,212,170,0.1); }
    .feature-icon { font-size: 2rem; margin-bottom: 1rem; }
    .feature h3 { font-size: 1.2rem; margin-bottom: 0.5rem; font-weight: 700; color: #fff; }
    .feature p { color: #888; font-size: 0.95rem; }
    .cta-section { text-align: center; padding: 5rem 2rem; background: #111; border-top: 1px solid #222; border-bottom: 1px solid #222; }
    .cta-section h2 { font-size: 2rem; margin-bottom: 1rem; font-weight: 700; color: #fff; }
    .cta-section p { color: #888; margin-bottom: 2rem; font-size: 1.1rem; }
    footer { text-align: center; padding: 2rem; color: #555; font-size: 0.85rem; }
    footer a { color: #00d4aa; text-decoration: none; }
    @media (max-width: 768px) { .features-grid { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <section class="hero">
    <div class="hero-content">
      <h1>${escapeHtml(headline)}</h1>
      <p>${escapeHtml(subheadline)}</p>
      <a href="${escapeHtml(ctaLink)}" class="cta-btn">${escapeHtml(cta)}</a>
    </div>
  </section>

  <section class="features">
    <h2>Why ${escapeHtml(productName)}?</h2>
    <div class="features-grid">
      ${generateFeatures(features)}
    </div>
  </section>

  <section class="cta-section">
    <h2>Ready to launch?</h2>
    <p>Get started with ${escapeHtml(productName)} in seconds.</p>
    <a href="${escapeHtml(ctaLink)}" class="cta-btn">${escapeHtml(cta)}</a>
  </section>

  <footer>
    <p>&copy; ${new Date().getFullYear()} ${escapeHtml(productName)}. All rights reserved.</p>
    <p style="margin-top: 0.5rem;">Made with <a href="https://pagepilot.site" target="_blank">PagePilot</a></p>
  </footer>
</body>
</html>`;
}

module.exports = { TEMPLATES, extractFeaturesFromDescription, generateHeadline, generateSubheadline, escapeHtml };
