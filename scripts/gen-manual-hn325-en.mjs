// HN325 Operating Manual PDF — ENGLISH
import fs from 'fs';
import path from 'path';
import yaml from 'yaml';
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';

const PRODUCT_FILE = path.resolve('src/content/products/standard-hydraulic-oil-press.md');
const OUT_PDF = path.resolve('Haonuo-HN325-Operating-Manual.pdf');
const OUT_HTML = path.resolve('manual-hn325-en.html');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const IMG_SRC = path.resolve('public/images/products/standard-hydraulic-oil-press.webp');

// ============ Load & compress product image ============
const compressedBuf = await sharp(IMG_SRC)
  .resize(520, null, { withoutEnlargement: true })
  .webp({ quality: 80 })
  .toBuffer();
const IMG_B64 = `data:image/webp;base64,${compressedBuf.toString('base64')}`;

// ============ Load product data ============
const raw = fs.readFileSync(PRODUCT_FILE, 'utf8');
const clean = raw.charCodeAt(0) === 0xFEFF ? raw.slice(1) : raw;
const fmMatch = clean.match(/^---\r?\n([\s\S]*?)\r?\n---/);
const data = fmMatch ? yaml.parse(fmMatch[1]) : {};

// ============ Contact info ============
const CONTACT = {
  company: 'Shandong Haonuo Machinery Equipment Group Co., Ltd.',
  brand: 'Haonuo Machinery',
  model: 'HN325',
  address: 'No. 88, Nanyang Road, Qingzhou Economic Development Zone, Qingzhou, Weifang, Shandong 262500, China',
  email: 'info@hydoilpress.com',
  tel: '+86-18957149128',
  web: 'www.hydoilpress.com',
};

// ============ HTML ============
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>HN325 Hydraulic Oil Press — Operating Manual</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Bebas+Neue&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
  @page { size: A4 portrait; margin: 14mm 12mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Inter', sans-serif; color: #1a1a1a; line-height: 1.55; font-size: 9.5pt; }
  h1 { font-family: 'Bebas Neue', sans-serif; font-size: 28pt; letter-spacing: 0.5pt; color: #111; margin-bottom: 4pt; }
  h2 { font-family: 'Bebas Neue', sans-serif; font-size: 16pt; letter-spacing: 0.3pt; color: #111; border-bottom: 2px solid #c8a058; padding-bottom: 3pt; margin: 16pt 0 8pt; page-break-after: avoid; }
  h3 { font-size: 11pt; font-weight: 700; color: #333; margin: 10pt 0 4pt; }
  p { margin-bottom: 6pt; }
  table { width: 100%; border-collapse: collapse; margin: 6pt 0 10pt; font-size: 9pt; }
  th, td { border: 1px solid #d0d0d0; padding: 5pt 8pt; text-align: left; vertical-align: top; }
  th { background: #1a1a1a; color: #fff; font-weight: 600; font-size: 8.5pt; letter-spacing: 0.3pt; }
  tr:nth-child(even) td { background: #f7f7f7; }
  ul, ol { margin: 4pt 0 6pt 18pt; }
  li { margin-bottom: 2pt; }
  .note { background: #fff8e1; border-left: 3px solid #c8a058; padding: 6pt 10pt; margin: 8pt 0; font-size: 9pt; }
  .warning { background: #ffebee; border-left: 3px solid #c62828; padding: 6pt 10pt; margin: 8pt 0; font-size: 9pt; color: #8b0000; }
  .code { font-family: 'JetBrains Mono', monospace; font-size: 8.5pt; background: #f3f3f3; padding: 1pt 4pt; border-radius: 2pt; }
  .page-break { page-break-before: always; }

  /* Cover */
  .cover { height: 260mm; display: flex; flex-direction: column; justify-content: space-between; padding: 20mm 14mm; background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%); color: #fff; page-break-after: always; }
  .cover-top { border-top: 4px solid #c8a058; padding-top: 12mm; }
  .cover-brand { font-family: 'Bebas Neue', sans-serif; font-size: 22pt; letter-spacing: 2pt; color: #c8a058; }
  .cover-sub { font-size: 10pt; color: #aaa; letter-spacing: 1pt; margin-top: 2mm; }
  .cover-title { font-family: 'Bebas Neue', sans-serif; font-size: 52pt; line-height: 0.95; margin-top: 20mm; letter-spacing: 1pt; }
  .cover-model { font-family: 'JetBrains Mono', monospace; font-size: 16pt; color: #c8a058; margin-top: 4mm; }
  .cover-bottom { border-top: 1px solid #444; padding-top: 10mm; font-size: 9pt; color: #bbb; }
  .cover-bottom div { margin-bottom: 3mm; }
  .cover-label { color: #c8a058; font-weight: 600; letter-spacing: 0.5pt; }

  /* TOC */
  .toc { padding-top: 20mm; }
  .toc-title { font-family: 'Bebas Neue', sans-serif; font-size: 24pt; margin-bottom: 12mm; border-bottom: 3px solid #c8a058; padding-bottom: 6pt; }
  .toc-item { display: flex; justify-content: space-between; font-size: 11pt; margin-bottom: 5pt; }
  .toc-num { font-weight: 700; color: #1a1a1a; min-width: 14mm; }
  .toc-name { flex: 1; }

  /* Safety */
  .safety-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10pt; margin: 6pt 0; }
  .safety-box { border: 1px solid #d0d0d0; padding: 8pt 10pt; font-size: 9pt; }
  .safety-box h4 { font-size: 9.5pt; margin-bottom: 3pt; color: #8b0000; }

  /* Spec section */
  .spec-section { margin: 6pt 0 14pt; }
  .spec-section h3 { border-bottom: 1px solid #c8a058; padding-bottom: 2pt; }

  /* Flow steps */
  .flow-step { margin: 6pt 0; padding-left: 12pt; border-left: 3px solid #c8a058; }
  .flow-step h4 { font-size: 10pt; color: #1a1a1a; }

  /* Contact footer */
  .contact-block { background: #1a1a1a; color: #fff; padding: 12pt 14pt; margin-top: 10pt; }
  .contact-block h3 { color: #c8a058; border: none; margin: 0 0 6pt; font-size: 12pt; }
  .contact-block p { margin-bottom: 2pt; font-size: 9pt; color: #ddd; }
  .contact-block .label { color: #c8a058; font-weight: 600; }
</style>
</head>
<body>

<!-- ========== COVER ========== -->
<section class="cover">
  <div class="cover-top">
    <div class="cover-brand">HAONUO MACHINERY</div>
    <div class="cover-sub">HYDRAULIC OIL PRESS EQUIPMENT</div>
  </div>
  <div>
    <div class="cover-title">Operating<br>Manual</div>
    <div class="cover-model">MODEL ${data.model}</div>
  </div>
  <div class="cover-bottom">
    <div><span class="cover-label">MACHINE</span> Standard Hydraulic Oil Press · 325 Tonnes</div>
    <div><span class="cover-label">FACTORY</span> ${CONTACT.company}</div>
    <div><span class="cover-label">VERSION</span> Rev. 1.0 — 2026</div>
    <div><span class="cover-label">CONTACT</span> ${CONTACT.email} · ${CONTACT.tel}</div>
  </div>
</section>

<!-- ========== TABLE OF CONTENTS ========== -->
<section class="toc page-break">
  <div class="toc-title">Contents</div>
  <div class="toc-item"><span class="toc-num">1</span><span class="toc-name">Safety Precautions</span></div>
  <div class="toc-item"><span class="toc-num">2</span><span class="toc-name">Machine Overview</span></div>
  <div class="toc-item"><span class="toc-num">3</span><span class="toc-name">Technical Specifications</span></div>
  <div class="toc-item"><span class="toc-num">4</span><span class="toc-name">Installation Requirements</span></div>
  <div class="toc-item"><span class="toc-num">5</span><span class="toc-name">Operation Guide</span></div>
  <div class="toc-item"><span class="toc-num">6</span><span class="toc-name">Seed Preparation &amp; Yields</span></div>
  <div class="toc-item"><span class="toc-num">7</span><span class="toc-name">Output &amp; Capacity</span></div>
  <div class="toc-item"><span class="toc-num">8</span><span class="toc-name">Materials &amp; Build Quality</span></div>
  <div class="toc-item"><span class="toc-num">9</span><span class="toc-name">Configurations &amp; Options</span></div>
  <div class="toc-item"><span class="toc-num">10</span><span class="toc-name">Warranty &amp; After-Sales</span></div>
  <div class="toc-item"><span class="toc-num">11</span><span class="toc-name">Contact Information</span></div>
</section>

<!-- ========== 1. SAFETY ========== -->
<section class="page-break">
  <h2>1. Safety Precautions</h2>
  <p>The HN325 generates <strong>325 tonnes of static hydraulic force</strong>. Serious injury or equipment damage can result from improper operation. Read and comply with all points below before operating the machine.</p>

  <div class="warning">
    <strong>ALWAYS</strong> read this manual fully before your first run. Keep a printed copy near the machine at all times.
  </div>

  <div class="safety-grid">
    <div class="safety-box">
      <h4>Hydraulic Pressure</h4>
      System pressure reaches 60 MPa. Never open valve blocks, cylinders or oil lines while under pressure. Depressurize fully before any maintenance.
    </div>
    <div class="safety-box">
      <h4>Pinch &amp; Crush Hazards</h4>
      The ram travels 850 mm. Keep hands, clothing and tools clear of the cylinder barrel and tabung press during operation.
    </div>
    <div class="safety-box">
      <h4>Hot Pressing</h4>
      Roasted seed reaches 80–110 °C. Wear heat-resistant gloves when loading and discharging. The extracted oil and cake are hot.
    </div>
    <div class="safety-box">
      <h4>Electrical Safety</h4>
      380V / 50Hz three-phase supply. Disconnect the main breaker before any electrical work. Do not operate with wet hands.
    </div>
    <div class="safety-box">
      <h4>Oil Pressure Relief</h4>
      After stopping, the hydraulic system retains residual pressure. Wait 2–3 minutes and open the return valve slowly before any disassembly.
    </div>
    <div class="safety-box">
      <h4>Staff Training</h4>
      Only trained operators may use the HN325. Haonuo provides video-call installation and operation guidance on request.
    </div>
  </div>

  <div class="note">
    <strong>Note:</strong> This manual covers the standard HN325. Custom configurations (larger tabung press, stainless steel barrel, 415V supply) may have additional requirements — consult your factory-specific addendum.
  </div>
</section>

<!-- ========== 2. MACHINE OVERVIEW ========== -->
<section>
  <h2>2. Machine Overview</h2>
  <p>The HN325 is a commercial-grade hydraulic oil press designed for small and mid-size mills. It uses a static hydraulic cylinder to apply 325 tonnes of pressure on seed inside a slotted-wall tabung press. Oil is squeezed through the slot walls; dry cake remains and is removed from the top.</p>

  <h3>How It Works</h3>
  <p>Cleaned, conditioned — and usually roasted — seed is loaded in batches of 20–100 kg into the tabung press. The 325-ton ram descends at a controlled rate, applying static pressure for 30–40 minutes (hot pressing) or about 2 hours (cold pressing). Static pressing adds no friction heat, so raw cold-pressed seed stays naturally below 60 °C — ideal for preserving delicate oils.</p>

  <h3>Single vs Double Tabung Press</h3>
  <p>The HN325 is available in two configurations sharing one hydraulic station:</p>
  <table>
    <tr><th>Configuration</th><th>Operation</th><th>Best for</th></tr>
    <tr><td>Single tabung press</td><td>Press → unload → reload → press</td><td>Smaller daily volume, tighter footprint</td></tr>
    <tr><td>Double tabung press</td><td>Tabung press A presses while tabung press B is unloaded/reloaded</td><td>Higher daily output, continuous production</td></tr>
  </table>
  <div class="note">With double-barrel setup, output nearly doubles because loading time overlaps with pressing time.</div>

  <h3>Applicable Oilseeds</h3>
  <p>The HN325 presses most conventional oilseeds:</p>
  <p><strong>Sesame · Peanut · Walnut · Tea seed (Camellia) · Flaxseed · Rapeseed · Sunflower seed · Soybean</strong></p>
  <p>For harder materials requiring higher force (coconut VCO, walnut cold-pressing), see the HN426 at 500 tonnes. For the smallest batches and tightest budget, see the HN300.</p>
</section>

<!-- ========== 3. TECHNICAL SPECIFICATIONS ========== -->
<section class="page-break">
  <h2>3. Technical Specifications</h2>
  <table>
    ${data.specifications.map(s => `<tr><td><strong>${s.name}</strong></td><td>${s.value}</td></tr>`).join('')}
  </table>

  <h3>Dimensions</h3>
  <table>
    <tr><th>Configuration</th><th>Length × Width × Height</th><th>Weight</th></tr>
    <tr><td>Single tabung press</td><td>1,200 × 1,200 × 2,450 mm</td><td>1.42 Tonnes</td></tr>
    <tr><td>Double tabung press</td><td>2,100 × 1,200 × 2,450 mm</td><td>1.72 Tonnes</td></tr>
  </table>

  <h3>Power Supply</h3>
  <p>380V / 50Hz three-phase as standard. 415V version available on request — specify your local grid standard when ordering. Motor power: 2.2 kW.</p>
</section>

<!-- ========== 4. INSTALLATION ========== -->
<section>
  <h2>4. Installation Requirements</h2>

  <h3>Floor &amp; Space</h3>
  <p>No special foundation is needed — the HN325 sits on any flat industrial floor rated for at least <strong>2 tonnes</strong>. Minimum clear height: <strong>2.5 metres</strong> from floor to ceiling for ram travel and tabung press removal. Plan 600 mm of clearance on all sides for loading, unloading and maintenance access.</p>

  <h3>Electrical</h3>
  <p>380V / 50Hz three-phase supply with a minimum 16 A breaker. Have a certified electrician run the final connection. A ground fault circuit interrupter is recommended.</p>

  <h3>First Run Checklist</h3>
  <ol>
    <li>Confirm hydraulic oil level in the reservoir (top-up with ISO VG 46 anti-wear hydraulic oil if needed)</li>
    <li>Check all bolts, valves and line connections for tightness</li>
    <li>Run the ram through 3–4 empty cycles to purge air from the system</li>
    <li>Load a small 20–30 kg test batch of crushed seed and run a full pressing cycle</li>
    <li>Confirm no leaks, unusual noise or excessive vibration</li>
  </ol>
</section>

<!-- ========== 5. OPERATION GUIDE ========== -->
<section class="page-break">
  <h2>5. Operation Guide</h2>

  <h3>Hot Pressing (standard procedure)</h3>
  <p>Used for most oilseeds — peanut, sesame, rapeseed, sunflower, tea seed, soybean. Roasting oilseed develops flavour and improves oil yield by 5–10 %.</p>

  <div class="flow-step">
    <h4>Step 1 — Prepare the seed</h4>
    <p>Clean, crush and roast to 80–100 °C (adjust per seed — see Section 6). For soybeans, steam-cook after crushing.</p>
  </div>
  <div class="flow-step">
    <h4>Step 2 — Load the tabung press</h4>
    <p>Pour the hot seed into the tabung press. Do not overfill — 100 kg is the maximum per batch; fluffy materials (soybean, sunflower) may only fill to 70–80 kg. Level the top surface.</p>
  </div>
  <div class="flow-step">
    <h4>Step 3 — Start the pressing cycle</h4>
    <p>Close the safety gate. Engage the hydraulic pump. The ram descends automatically. Full pressure is reached in about 2–3 minutes. Press time: <strong>30–40 minutes</strong> depending on seed type and moisture.</p>
  </div>
  <div class="flow-step">
    <h4>Step 4 — Collect the oil</h4>
    <p>Oil begins flowing through the tabung press slots within 5–10 minutes. Direct it into a collection container. Continue until flow stops.</p>
  </div>
  <div class="flow-step">
    <h4>Step 5 — Remove the cake</h4>
    <p>After the cycle completes, raise the ram slowly. Lift the cake out of the tabung press. The residual cake contains 6–8 % oil — it is sold as animal feed.</p>
  </div>

  <h3>Cold Pressing</h3>
  <p>Used for walnuts, coconuts and other premium oils where low temperature preserves flavour and nutrition. No roasting — the seed is crushed and loaded at room temperature.</p>

  <p>The cold-press cycle takes approximately <strong>2 hours</strong> — the HN325's 60 MPa system pressure is sufficient, but cold-pressed material is denser and slower to yield. For a dedicated cold-press business, consider the HN426 with 500 tonnes.</p>
</section>

<!-- ========== 6. SEED PREPARATION & YIELDS ========== -->
<section>
  <h2>6. Seed Preparation &amp; Yields</h2>

  <h3>Reference Oil Yields</h3>
  <p>Gross yield per 100 kg of prepared raw material (cleaned, crushed/roasted before pressing). From factory tests and production records — actual yield varies with variety, moisture, temperature and preparation.</p>

  <table>
    <tr><th>Seed</th><th>Yield</th><th>Notes</th></tr>
    <tr><td>Peanut</td><td>42–52 %</td><td>Rich aroma, golden oil</td></tr>
    <tr><td>Sesame</td><td>42–52 %</td><td>Roast &amp; press direct</td></tr>
    <tr><td>Sunflower seed</td><td>40–50 %</td><td>Clean, crush, roast</td></tr>
    <tr><td>Flaxseed</td><td>35–40 %</td><td>Hot or cold</td></tr>
    <tr><td>Rapeseed</td><td>30–40 %</td><td>High-yield, fragrant</td></tr>
    <tr><td>Tea seed (Camellia)</td><td>15–35 %</td><td>Clear colour, pure aroma</td></tr>
    <tr><td>Soybean</td><td>12–18 %</td><td>Hot or cold</td></tr>
    <tr><td>Walnut</td><td>55–65 % (cold)</td><td>Crush raw, press cold</td></tr>
    <tr><td>Coconut</td><td>30–40 % (cold)</td><td>Stainless tabung press recommended</td></tr>
  </table>

  <h3>Typical Production Lines</h3>
  <table>
    <tr><th>Seed</th><th>Typical Line</th></tr>
    <tr><td>Sesame</td><td>Drum roaster → HN325</td></tr>
    <tr><td>Peanut</td><td>Crusher → Drum roaster → HN325</td></tr>
    <tr><td>Soybean (hot)</td><td>Pre-press machine → Steam cooker → HN325</td></tr>
    <tr><td>Walnut (cold)</td><td>Crusher → HN325 (no roasting)</td></tr>
    <tr><td>General purpose</td><td>Seed cleaner → (crusher if needed) → HN325 → Filter press</td></tr>
  </table>

  <div class="note">Unsure about your material or target daily volume? Contact us — send a sample and we will run a material test and design the exact production line.</div>
</section>

<!-- ========== 7. OUTPUT & CAPACITY ========== -->
<section class="page-break">
  <h2>7. Output &amp; Capacity</h2>

  <h3>Estimated Daily Output</h3>
  <table>
    <tr><th>Configuration</th><th>Hot pressing · 8 h shift</th><th>Cold pressing · 8 h shift</th></tr>
    <tr><td>Single tabung press</td><td>~900–1,000 kg</td><td>~300–400 kg</td></tr>
    <tr><td>Double tabung press</td><td>~1,200–1,400 kg</td><td>~600–700 kg</td></tr>
  </table>

  <h3>Cycle Times</h3>
  <table>
    <tr><th>Operation</th><th>Time per batch</th></tr>
    <tr><td>Hot pressing</td><td>30–40 min press + 10–15 min loading &amp; cake removal</td></tr>
    <tr><td>Cold pressing</td><td>~2 h press + loading &amp; cake removal</td></tr>
  </table>

  <p>Estimated from cycle times at full 100 kg batches — <strong>not a guaranteed capacity</strong>. Actual output depends on seed type, staff rhythm and preparation. Fluffy materials fill the tabung press below 100 kg, so plan proportionally lower.</p>
</section>

<!-- ========== 8. MATERIALS ========== -->
<section>
  <h2>8. Materials &amp; Build Quality</h2>

  <table>
    <tr><th>Component</th><th>Material</th><th>Standard</th></tr>
    <tr><td>Hydraulic cylinder</td><td>27SiMn alloy steel, heat-treated, pressure-tested</td><td>GB/T 3077</td></tr>
    <tr><td>Tabung press (press barrel)</td><td>Q690 high-strength steel, nickel-plated inside and out</td><td>—</td></tr>
    <tr><td>Base frame</td><td>Q355B structural steel</td><td>GB/T 1591</td></tr>
    <tr><td>Valve block</td><td>Electroplated steel (rust protection)</td><td>—</td></tr>
    <tr><td>Tabung press wall</td><td>Slot-walled (not drilled) — faster oil release</td><td>—</td></tr>
  </table>

  <div class="note">
    No bare carbon steel touches the oil — the tabung press is nickel-plated on both internal and external surfaces. Food-grade stainless steel (tabung press only) is available as a custom option.
  </div>
</section>

<!-- ========== 9. CONFIGURATIONS ========== -->
<section>
  <h2>9. Configurations &amp; Options</h2>

  <h3>Standard</h3>
  <ul>
    <li>325 tonnes pressing force</li>
    <li>Ø390 × 800 mm tabung press</li>
    <li>Single or double tabung press</li>
    <li>380V / 50Hz power supply</li>
  </ul>

  <h3>Custom Options</h3>
  <ul>
    <li><strong>Tabung press</strong> — Ø300 to Ø630 mm diameter, custom height</li>
    <li><strong>Food-grade stainless steel tabung press</strong> (for coconut VCO, cold-pressed premium oils)</li>
    <li><strong>415V power supply</strong> (Nigeria, West Africa and other grids)</li>
    <li><strong>Sesame-specific narrow tabung press</strong> (concentrates pressure, highest sesame yield)</li>
  </ul>

  <table>
    <tr><th>Configuration</th><th>Build Time</th></tr>
    <tr><td>Standard</td><td>15–25 working days</td></tr>
    <tr><td>Custom</td><td>30–45 working days</td></tr>
  </table>
</section>

<!-- ========== 10. WARRANTY ========== -->
<section class="page-break">
  <h2>10. Warranty &amp; After-Sales</h2>

  <table>
    <tr><td><strong>Warranty</strong></td><td>1 year from date of shipment</td></tr>
    <tr><td><strong>Pre-shipment test</strong></td><td>48-hour continuous full-load test on every machine</td></tr>
    <tr><td><strong>Technical support</strong></td><td>Lifetime — installation and operation guided by video call / WhatsApp</td></tr>
    <tr><td><strong>Spare parts</strong></td><td>Common wear parts stocked, express shipped worldwide</td></tr>
  </table>

  <h3>Payment &amp; Shipping</h3>
  <ul>
    <li>Payment: 30 % deposit with order, 70 % balance before shipment</li>
    <li>Shipping: FOB by default (CIF to your port on request), by sea</li>
    <li>Ocean transit: ~4–6 weeks to West African ports (varies by destination and schedule)</li>
    <li>Full shipping documents provided with every shipment</li>
  </ul>
</section>

<!-- ========== 11. CONTACT ========== -->
<section>
  <h2>11. Contact Information</h2>

  <div class="contact-block">
    <h3>HAONUO MACHINERY</h3>
    <p><span class="label">Factory</span> ${CONTACT.company}</p>
    <p><span class="label">Address</span> ${CONTACT.address}</p>
    <p><span class="label">Email</span> ${CONTACT.email}</p>
    <p><span class="label">Phone / WhatsApp</span> ${CONTACT.tel}</p>
    <p><span class="label">Website</span> ${CONTACT.web}</p>
    <p><span class="label">Model</span> HN325 Standard Hydraulic Oil Press</p>
  </div>

  <div style="margin-top: 14pt; font-size: 9pt; color: #555;">
    <p>© 2026 Haonuo Machinery. All specifications subject to change without prior notice. This manual covers the standard HN325 configuration — custom configurations may have additional requirements.</p>
  </div>
</section>

</body>
</html>`;

fs.writeFileSync(OUT_HTML, html, 'utf8');
console.log('HTML written to', OUT_HTML);

// ============ Generate PDF ============
const browser = await puppeteer.launch({
  executablePath: CHROME,
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
});
const page = await browser.newPage();
await page.setContent(html, { waitUntil: 'networkidle0' });
await page.pdf({
  path: OUT_PDF,
  format: 'A4',
  printBackground: true,
  margin: { top: '14mm', bottom: '14mm', left: '12mm', right: '12mm' },
});
await browser.close();
console.log('PDF written to', OUT_PDF);
