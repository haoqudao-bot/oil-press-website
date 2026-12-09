// HN325 操作说明书 PDF — 中文
import fs from 'fs';
import path from 'path';
import yaml from 'yaml';
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';

const PRODUCT_FILE = path.resolve('src/content/products/standard-hydraulic-oil-press.md');
const OUT_PDF = path.resolve('浩诺机械HN325液压榨油机操作说明书.pdf');
const OUT_HTML = path.resolve('manual-hn325-zh.html');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const IMG_SRC = path.resolve('public/images/products/standard-hydraulic-oil-press.webp');

// ============ 压缩产品图 ============
const compressedBuf = await sharp(IMG_SRC)
  .resize(520, null, { withoutEnlargement: true })
  .webp({ quality: 80 })
  .toBuffer();
const IMG_B64 = `data:image/webp;base64,${compressedBuf.toString('base64')}`;

// ============ 读取产品数据 ============
const raw = fs.readFileSync(PRODUCT_FILE, 'utf8');
const clean = raw.charCodeAt(0) === 0xFEFF ? raw.slice(1) : raw;
const fmMatch = clean.match(/^---\r?\n([\s\S]*?)\r?\n---/);
const data = fmMatch ? yaml.parse(fmMatch[1]) : {};

// 规格字段中文映射
const SPEC_ZH = {
  'Model (Single/Double)': '型号（单桶/双桶）',
  'Pressing Force': '额定压榨力',
  'Cake Surface Pressure': '饼面压强',
  'Hydraulic System Pressure': '系统压强',
  'Tabung Press Diameter': '桶径',
  'Tabung Press Height': '桶高',
  'Piston Stroke': '活塞行程',
  'Batch Capacity': '单次投料量',
  'Power': '电源',
  'Motor Power': '电机功率',
  'Machine Weight (Single/Double)': '机器重量（单桶/双桶）',
  'Overall Dimensions (Single/Double)': '外形尺寸（单桶/双桶）',
  'Residual Oil in Cake': '饼中残油率',
  'MOQ': '起订量',
};

const CONTACT = {
  company: '山东浩诺机械设备集团有限公司',
  brand: '浩诺机械',
  model: 'HN325',
  address: '山东省潍坊市青州市南阳路88号青州经济开发区',
  email: 'info@hydoilpress.com',
  tel: '+86-18957149128',
  web: 'www.hydoilpress.com',
};

function zhSpecName(name) {
  return SPEC_ZH[name] || name;
}

// ============ HTML ============
const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<title>HN325 液压榨油机操作说明书</title>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;600;700&family=Bebas+Neue&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
  @page { size: A4 portrait; margin: 14mm 12mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Noto Sans SC', 'Microsoft YaHei', sans-serif; color: #1a1a1a; line-height: 1.6; font-size: 9.5pt; }
  h1 { font-family: 'Bebas Neue', sans-serif; font-size: 28pt; letter-spacing: 0.5pt; color: #111; margin-bottom: 4pt; }
  h2 { font-size: 15pt; font-weight: 700; color: #111; border-bottom: 2px solid #c8a058; padding-bottom: 3pt; margin: 16pt 0 8pt; page-break-after: avoid; letter-spacing: 1pt; }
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
  .page-break { page-break-before: always; }

  /* 封面 */
  .cover { height: 260mm; display: flex; flex-direction: column; justify-content: space-between; padding: 20mm 14mm; background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%); color: #fff; page-break-after: always; }
  .cover-top { border-top: 4px solid #c8a058; padding-top: 12mm; }
  .cover-brand { font-family: 'Bebas Neue', sans-serif; font-size: 22pt; letter-spacing: 2pt; color: #c8a058; }
  .cover-sub { font-size: 10pt; color: #aaa; letter-spacing: 1pt; margin-top: 2mm; }
  .cover-title { font-size: 42pt; font-weight: 700; margin-top: 20mm; letter-spacing: 2pt; }
  .cover-title-en { font-family: 'Bebas Neue', sans-serif; font-size: 32pt; letter-spacing: 1pt; color: #c8a058; }
  .cover-model { font-family: 'JetBrains Mono', monospace; font-size: 16pt; color: #c8a058; margin-top: 4mm; }
  .cover-bottom { border-top: 1px solid #444; padding-top: 10mm; font-size: 9pt; color: #bbb; }
  .cover-bottom div { margin-bottom: 3mm; }
  .cover-label { color: #c8a058; font-weight: 600; letter-spacing: 0.5pt; }

  /* 目录 */
  .toc { padding-top: 20mm; }
  .toc-title { font-size: 22pt; font-weight: 700; margin-bottom: 12mm; border-bottom: 3px solid #c8a058; padding-bottom: 6pt; }
  .toc-item { display: flex; justify-content: space-between; font-size: 11pt; margin-bottom: 5pt; }
  .toc-num { font-weight: 700; color: #1a1a1a; min-width: 14mm; }

  .safety-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10pt; margin: 6pt 0; }
  .safety-box { border: 1px solid #d0d0d0; padding: 8pt 10pt; font-size: 9pt; }
  .safety-box h4 { font-size: 9.5pt; margin-bottom: 3pt; color: #8b0000; }

  .flow-step { margin: 6pt 0; padding-left: 12pt; border-left: 3px solid #c8a058; }
  .flow-step h4 { font-size: 10pt; color: #1a1a1a; }

  .contact-block { background: #1a1a1a; color: #fff; padding: 12pt 14pt; margin-top: 10pt; }
  .contact-block h3 { color: #c8a058; border: none; margin: 0 0 6pt; font-size: 12pt; }
  .contact-block p { margin-bottom: 2pt; font-size: 9pt; color: #ddd; }
  .contact-block .label { color: #c8a058; font-weight: 600; }
</style>
</head>
<body>

<!-- 封面 -->
<section class="cover">
  <div class="cover-top">
    <div class="cover-brand">HAONUO MACHINERY · 浩诺机械</div>
    <div class="cover-sub">液压榨油设备制造商</div>
  </div>
  <div>
    <div class="cover-title">操作说明书</div>
    <div class="cover-title-en">Operating Manual</div>
    <div class="cover-model">MODEL ${data.model}</div>
  </div>
  <div class="cover-bottom">
    <div><span class="cover-label">设备型号</span> ${data.title.en} · 325 吨</div>
    <div><span class="cover-label">制造商</span> ${CONTACT.company}</div>
    <div><span class="cover-label">版本</span> Rev. 1.0 — 2026</div>
    <div><span class="cover-label">联系方式</span> ${CONTACT.email} · ${CONTACT.tel}</div>
  </div>
</section>

<!-- 目录 -->
<section class="toc page-break">
  <div class="toc-title">目录</div>
  <div class="toc-item"><span class="toc-num">1</span><span>安全注意事项</span></div>
  <div class="toc-item"><span class="toc-num">2</span><span>机器概述</span></div>
  <div class="toc-item"><span class="toc-num">3</span><span>技术规格</span></div>
  <div class="toc-item"><span class="toc-num">4</span><span>安装要求</span></div>
  <div class="toc-item"><span class="toc-num">5</span><span>操作指南</span></div>
  <div class="toc-item"><span class="toc-num">6</span><span>油料预处理与出油率</span></div>
  <div class="toc-item"><span class="toc-num">7</span><span>产量与产能</span></div>
  <div class="toc-item"><span class="toc-num">8</span><span>材质与制造</span></div>
  <div class="toc-item"><span class="toc-num">9</span><span>配置与选项</span></div>
  <div class="toc-item"><span class="toc-num">10</span><span>质保与售后</span></div>
  <div class="toc-item"><span class="toc-num">11</span><span>联系方式</span></div>
</section>

<!-- 1. 安全 -->
<section class="page-break">
  <h2>一、安全注意事项</h2>
  <p>HN325 液压榨油机最大产生 <strong>325 吨静态液压力</strong>。操作不当可能造成严重人身伤害或设备损坏。首次操作前请完整阅读本说明书。</p>
  <div class="warning">
    <strong>务必</strong>在首次使用前完整阅读本说明书。机器旁应常备一份纸质副本。
  </div>
  <div class="safety-grid">
    <div class="safety-box"><h4>液压压力</h4>系统最高压力 60 MPa。加压状态下严禁打开阀块、油缸或油管。维护前必须完全卸压。</div>
    <div class="safety-box"><h4>挤压伤害</h4>活塞行程 850 mm，运行期间手、衣物、工具必须远离油缸筒体和榨桶。</div>
    <div class="safety-box"><h4>高温防护</h4>热压时油料经炒制可达 80-110 ℃。装料和出饼时请戴耐高温手套。榨出的油和饼温度较高。</div>
    <div class="safety-box"><h4>用电安全</h4>标准 380V / 50Hz 三相电源。电气作业前必须断开主断路器。严禁湿手操作。</div>
    <div class="safety-box"><h4>压力释放</h4>停机后液压系统可能留有残余压力。维护前等待 2-3 分钟，缓慢打开回油阀卸压。</div>
    <div class="safety-box"><h4>人员培训</h4>仅经培训的操作人员方可使用本设备。浩诺提供视频安装及操作指导。</div>
  </div>
  <div class="note">本说明书覆盖标准 HN325 配置，定制版本（加大榨桶、不锈钢桶、415V 电源）可能有额外要求，请查阅专属附页。</div>
</section>

<!-- 2. 概述 -->
<section>
  <h2>二、机器概述</h2>
  <p>HN325 是面向中小型油坊的商用级液压榨油机，通过静态液压缸向密闭榨桶内的油料施加 325 吨压力。油分从桶壁开槽挤出，剩余干饼从顶部取出。</p>
  <h3>工作原理</h3>
  <p>经清理、调质（通常炒制）后的油料，以 20-100 kg 为批次装入榨桶。325 吨活塞下降，在 30-40 分钟（热压）或约 2 小时（冷压）内施加静态压力。静态压榨不产生摩擦热，冷压时原始油料自然保持在 60 ℃ 以下，完美保留油脂风味和营养。</p>
  <h3>单桶 vs 双桶</h3>
  <table>
    <tr><th>配置</th><th>工作方式</th><th>适用场景</th></tr>
    <tr><td>单桶</td><td>压榨 → 卸饼 → 装料 → 再压榨</td><td>日产量较小，场地紧凑</td></tr>
    <tr><td>双桶</td><td>A 桶压榨时 B 桶同步卸饼和装料</td><td>日产量更高，连续生产</td></tr>
  </table>
  <div class="note">双桶配置下，压榨时间与装料时间重叠，产量接近翻倍。</div>
  <h3>适用油料</h3>
  <p>HN325 可压榨大多数常见油料：<strong>芝麻 · 花生 · 核桃 · 茶籽 · 亚麻籽 · 菜籽 · 葵花籽 · 大豆</strong>。</p>
  <p>更硬的物料（椰子冷榨 VCO、核桃）建议选用 HN426（500 吨）。</p>
</section>

<!-- 3. 技术规格 -->
<section class="page-break">
  <h2>三、技术规格</h2>
  <table>
    ${data.specifications.map(s => `<tr><td><strong>${zhSpecName(s.name)}</strong></td><td>${s.value}</td></tr>`).join('')}
  </table>
  <h3>外形尺寸与重量</h3>
  <table>
    <tr><th>配置</th><th>长 × 宽 × 高</th><th>重量</th></tr>
    <tr><td>单桶</td><td>1,200 × 1,200 × 2,450 mm</td><td>1.42 吨</td></tr>
    <tr><td>双桶</td><td>2,100 × 1,200 × 2,450 mm</td><td>1.72 吨</td></tr>
  </table>
  <h3>电源</h3>
  <p>标准 380V / 50Hz 三相电源。可按需订购 415V 版本——请在下单时告知当地电网标准。电机功率：2.2 kW。</p>
</section>

<!-- 4. 安装 -->
<section>
  <h2>四、安装要求</h2>
  <h3>场地与空间</h3>
  <p>无需特殊基础——HN325 放置在额定承重 <strong>2 吨</strong> 以上的平整工业地面即可。最小净高 <strong>2.5 米</strong>（供活塞行程和榨桶取出）。四周预留 600 mm 空间用于装料、卸饼和维护。</p>
  <h3>电气</h3>
  <p>380V / 50Hz 三相电源，最小 16 A 断路器。请由持证电工完成最终接线，建议安装漏电保护。</p>
  <h3>首次开机检查清单</h3>
  <ol>
    <li>确认液压油箱液位（不足时加注 ISO VG 46 抗磨液压油）</li>
    <li>检查所有螺栓、阀门、油管连接是否紧固</li>
    <li>空机往返 3-4 次，排出系统内空气</li>
    <li>装入 20-30 kg 粉碎油料进行试压榨</li>
    <li>确认无泄漏、无异响、无过度振动</li>
  </ol>
</section>

<!-- 5. 操作指南 -->
<section class="page-break">
  <h2>五、操作指南</h2>
  <h3>热压作业（标准流程）</h3>
  <p>适用于大多数油料——花生、芝麻、菜籽、葵花籽、茶籽、大豆。炒制可提升出油率 5-10%，并产生浓郁香味。</p>
  <div class="flow-step"><h4>步骤 1 — 油料预处理</h4>清理、粉碎并炒制至 80-100 ℃（具体温度因油料而异，见第六节）。大豆需先蒸炒。</div>
  <div class="flow-step"><h4>步骤 2 — 装料入榨桶</h4>将热料倒入榨桶，不要超过 100 kg 上限。蓬松油料（大豆、葵花籽）实际装入量约 70-80 kg。表面刮平。</div>
  <div class="flow-step"><h4>步骤 3 — 启动压榨</h4>关闭安全门，启动液压泵。活塞自动下降，约 2-3 分钟达到全压。压榨时间：<strong>30-40 分钟</strong>（因油料和水分而异）。</div>
  <div class="flow-step"><h4>步骤 4 — 收集油脂</h4>压榨开始 5-10 分钟后油脂从桶壁开槽流出，导入收集容器。继续压榨直至出油停止。</div>
  <div class="flow-step"><h4>步骤 5 — 取出油饼</h4>压榨完成后缓慢升起活塞，从榨桶中取出饼。饼中残油率约 6-8%，可出售作动物饲料。</div>

  <h3>冷压作业</h3>
  <p>适用于核桃、椰子等保留低温风味的高档油脂。无需炒制——油料粉碎后常温装料。</p>
  <p>冷压周期约 <strong>2 小时</strong>——HN325 的 60 MPa 系统压力足够，但冷料密度大出油慢。冷压专用业务建议选用 500 吨的 HN426。</p>
</section>

<!-- 6. 油料与出油率 -->
<section>
  <h2>六、油料预处理与出油率</h2>
  <h3>参考出油率</h3>
  <p>每 100 kg 预处理原料（清理、粉碎/炒制后）的毛油得率。数据来自工厂测试和生产记录——实际出油率因品种、水分、温度和预处理而异。</p>
  <table>
    <tr><th>油料</th><th>出油率</th><th>备注</th></tr>
    <tr><td>花生</td><td>42-52%</td><td>香气浓郁，油色金黄</td></tr>
    <tr><td>芝麻</td><td>42-52%</td><td>炒后直接压榨</td></tr>
    <tr><td>葵花籽</td><td>40-50%</td><td>清理、粉碎、炒制</td></tr>
    <tr><td>亚麻籽</td><td>35-40%</td><td>热压或冷压</td></tr>
    <tr><td>菜籽</td><td>30-40%</td><td>高产、浓香</td></tr>
    <tr><td>茶籽</td><td>15-35%</td><td>油色清亮，香气纯正</td></tr>
    <tr><td>大豆</td><td>12-18%</td><td>热压或冷压</td></tr>
    <tr><td>核桃</td><td>55-65%（冷压）</td><td>粉碎生料，冷压</td></tr>
    <tr><td>椰子</td><td>30-40%（冷压）</td><td>建议配不锈钢榨桶</td></tr>
  </table>
  <h3>典型生产线配置</h3>
  <table>
    <tr><th>油料</th><th>典型流程</th></tr>
    <tr><td>芝麻</td><td>滚筒炒籽机 → HN325</td></tr>
    <tr><td>花生</td><td>破碎机 → 滚筒炒籽机 → HN325</td></tr>
    <tr><td>大豆（热压）</td><td>预压机 → 蒸汽蒸炒锅 → HN325</td></tr>
    <tr><td>核桃（冷压）</td><td>破碎机 → HN325（不炒制）</td></tr>
    <tr><td>通用配置</td><td>清理 →（需要时粉碎）→ HN325 → 滤油机</td></tr>
  </table>
  <div class="note">不确定你的物料或目标日产量？联系我们——寄一份样品过来，我们帮你做物料测试并设计完整生产线。</div>
</section>

<!-- 7. 产量 -->
<section class="page-break">
  <h2>七、产量与产能</h2>
  <h3>预计日产量</h3>
  <table>
    <tr><th>配置</th><th>热压 · 8 小时班次</th><th>冷压 · 8 小时班次</th></tr>
    <tr><td>单桶</td><td>约 900-1,000 kg</td><td>约 300-400 kg</td></tr>
    <tr><td>双桶</td><td>约 1,200-1,400 kg</td><td>约 600-700 kg</td></tr>
  </table>
  <h3>周期时间</h3>
  <table>
    <tr><th>工序</th><th>每批次用时</th></tr>
    <tr><td>热压</td><td>30-40 分钟压榨 + 10-15 分钟装料/卸饼</td></tr>
    <tr><td>冷压</td><td>约 2 小时压榨 + 装料/卸饼</td></tr>
  </table>
  <p>以上数据基于 100 kg 满批次周期时间估算，<strong>不是保证值</strong>。实际产量取决于油料种类、操作熟练度和预处理。蓬松油料装不满 100 kg，请相应下调预期。</p>
</section>

<!-- 8. 材质 -->
<section>
  <h2>八、材质与制造</h2>
  <table>
    <tr><th>部件</th><th>材质</th><th>标准</th></tr>
    <tr><td>液压缸</td><td>27SiMn 合金结构钢，热处理，压力测试</td><td>GB/T 3077</td></tr>
    <tr><td>榨桶</td><td>Q690 高强钢，内外镀镍</td><td>—</td></tr>
    <tr><td>底座</td><td>Q355B 结构钢</td><td>GB/T 1591</td></tr>
    <tr><td>阀块</td><td>电镀防腐蚀钢</td><td>—</td></tr>
    <tr><td>桶壁</td><td>开槽式（非钻孔）——出油更快</td><td>—</td></tr>
  </table>
  <div class="note">榨桶内外镀镍，无裸露碳钢接触油脂。食品级不锈钢榨桶（仅桶体）为可选定制。</div>
</section>

<!-- 9. 配置 -->
<section>
  <h2>九、配置与选项</h2>
  <h3>标准配置</h3>
  <ul>
    <li>325 吨额定压榨力</li>
    <li>Ø390 × 800 mm 榨桶</li>
    <li>单桶或双桶可选</li>
    <li>380V / 50Hz 电源</li>
  </ul>
  <h3>定制选项</h3>
  <ul>
    <li><strong>榨桶尺寸</strong>：Ø300 至 Ø630 mm 直径，高度可定制</li>
    <li><strong>食品级不锈钢榨桶</strong>（椰子冷榨 VCO、高档冷榨油推荐）</li>
    <li><strong>415V 电源</strong>（尼日利亚、西非等电网）</li>
    <li><strong>芝麻专用窄口桶</strong>（集中压力，出油率最高）</li>
  </ul>
  <table>
    <tr><th>配置</th><th>生产周期</th></tr>
    <tr><td>标准</td><td>15-25 个工作日</td></tr>
    <tr><td>定制</td><td>30-45 个工作日</td></tr>
  </table>
</section>

<!-- 10. 质保 -->
<section class="page-break">
  <h2>十、质保与售后</h2>
  <table>
    <tr><td><strong>质保期</strong></td><td>自发货起 1 年</td></tr>
    <tr><td><strong>出厂检测</strong></td><td>每台机器出厂前连续满负荷测试 48 小时</td></tr>
    <tr><td><strong>技术支持</strong></td><td>终身提供——视频安装指导 / WhatsApp 实时解答</td></tr>
    <tr><td><strong>零配件</strong></td><td>常用易损件常备库存，全球快递发出</td></tr>
  </table>
  <h3>付款与运输</h3>
  <ul>
    <li>付款：下单 30% 定金，发货前付清 70%</li>
    <li>运输：默认 FOB 报价（可按要求报 CIF 到港价），海运</li>
    <li>海运时效：至西非港口约 4-6 周（目的港和船期会有浮动）</li>
    <li>每票货提供全套运输单据</li>
  </ul>
</section>

<!-- 11. 联系方式 -->
<section>
  <h2>十一、联系方式</h2>
  <div class="contact-block">
    <h3>浩诺机械 · HAONUO MACHINERY</h3>
    <p><span class="label">工厂</span> ${CONTACT.company}</p>
    <p><span class="label">地址</span> ${CONTACT.address}</p>
    <p><span class="label">邮箱</span> ${CONTACT.email}</p>
    <p><span class="label">电话 / WhatsApp</span> ${CONTACT.tel}</p>
    <p><span class="label">官网</span> ${CONTACT.web}</p>
    <p><span class="label">型号</span> HN325 标准型液压榨油机</p>
  </div>
  <div style="margin-top: 14pt; font-size: 9pt; color: #555;">
    <p>© 2026 浩诺机械。所有规格参数如有变更，恕不另行通知。本说明书覆盖标准 HN325 配置，定制版本可能有额外要求。</p>
  </div>
</section>

</body>
</html>`;

fs.writeFileSync(OUT_HTML, html, 'utf8');
console.log('HTML written to', OUT_HTML);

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
