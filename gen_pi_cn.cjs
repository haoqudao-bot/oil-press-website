const { Document, Packer, Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell, WidthType } = require("docx");
const fs = require("fs");

const HAONUO_RED = "C0392B";
const CN_FONT = "微软雅黑";

function cell(text, opts = {}) {
  return new TableCell({
    width: opts.width ? { size: opts.width, type: WidthType.PERCENTAGE } : undefined,
    shading: opts.shading ? { fill: opts.shading } : undefined,
    children: [new Paragraph({
      alignment: opts.align || AlignmentType.LEFT,
      children: [new TextRun({ text, bold: opts.bold || false, color: opts.color || "000000", size: opts.size || 20, font: CN_FONT })]
    })]
  });
}

function tRow(cells, widths, isHeader) {
  return new TableRow({
    children: cells.map((c, j) => cell(c.text, {
      width: widths ? widths[j] : undefined,
      bold: isHeader,
      shading: isHeader ? HAONUO_RED : c.shading,
      color: isHeader ? "FFFFFF" : (c.color || "000000"),
      align: c.align || AlignmentType.LEFT
    }))
  });
}

function makeTable(data, widths) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: data.map((row, i) => tRow(row, widths, i === 0))
  });
}

const doc = new Document({
  sections: [{
    children: [
      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "山东浩诺机械设备集团有限公司", bold: true, size: 28, color: HAONUO_RED, font: CN_FONT })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "SHANDONG HAONUO MACHINERY EQUIPMENT GROUP CO., LTD.", bold: true, size: 20, color: HAONUO_RED, font: "Arial" })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, shading: { fill: HAONUO_RED }, children: [new TextRun({ text: "形 式 发 票", bold: true, size: 36, color: "FFFFFF", font: CN_FONT })] }),
      new Paragraph({ text: "" }),

      makeTable([
        [{ text: "发票编号：" }, { text: "PI-HN426-20261219" }, { text: "日期：" }, { text: "2026 年 12 月 19 日" }],
        [{ text: "买方：" }, { text: "Emmanuel，加纳\nWhatsApp: +233-XXX-XXXXXXX" }, { text: "卖方：" }, { text: "山东浩诺机械设备集团有限公司\n网址：hydoilpress.com" }]
      ], [25, 25, 25, 25]),

      new Paragraph({ text: "" }),

      makeTable([
        [{ text: "序号" }, { text: "品名" }, { text: "型号" }, { text: "数量" }, { text: "单价 (USD)" }, { text: "总价 (USD)" }],
        [{ text: "1", align: AlignmentType.CENTER }, { text: "液压榨油机" }, { text: "HN426", align: AlignmentType.CENTER }, { text: "1 套", align: AlignmentType.CENTER }, { text: "$9,200.00", align: AlignmentType.RIGHT }, { text: "$9,200.00", align: AlignmentType.RIGHT }]
      ], [6, 32, 14, 10, 18, 20]),

      new Paragraph({ text: "" }),
      new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: "FOB 青岛总价：玖仟贰佰美元整 / $9,200.00 USD", bold: true, size: 24, color: HAONUO_RED, font: CN_FONT })] }),
      new Paragraph({ text: "" }),

      new Paragraph({ children: [new TextRun({ text: "技 术 参 数 — HN426", bold: true, size: 24, color: HAONUO_RED, font: CN_FONT })] }),
      makeTable([
        [{ text: "参数" }, { text: "数值" }],
        [{ text: "压榨力" }, { text: "500 吨" }],
        [{ text: "系统压力" }, { text: "70 MPa" }],
        [{ text: "饼面压强" }, { text: "42 MPa" }],
        [{ text: "料筒内径" }, { text: "390 mm" }],
        [{ text: "料筒高度" }, { text: "800 mm" }],
        [{ text: "油缸外径" }, { text: "426 mm" }],
        [{ text: "电机功率" }, { text: "2.2 KW（380V/50Hz）" }],
        [{ text: "机器重量" }, { text: "2.4 吨" }],
        [{ text: "外形尺寸" }, { text: "1200 × 1200 × 2750 mm" }],
        [{ text: "料筒类型" }, { text: "条式开槽料筒（出油率更高）" }]
      ], [40, 60]),

      new Paragraph({ text: "" }),
      new Paragraph({ children: [new TextRun({ text: "价 款 包 含 项 目", bold: true, size: 24, color: HAONUO_RED, font: CN_FONT })] }),
      new Paragraph({ children: [new TextRun({ text: "✅ 液压榨油机主体、料桶、控制柜（含电机等）", size: 20, font: CN_FONT })] }),
      new Paragraph({ children: [new TextRun({ text: "✅ 2 个标准饼模（cake moulds）", size: 20, font: CN_FONT })] }),
      new Paragraph({ children: [new TextRun({ text: "✅ 木箱包装 + 出口报关 + 港口装船（FOB 青岛全包）", size: 20, font: CN_FONT })] }),
      new Paragraph({ children: [new TextRun({ text: "✅ 标准密封件 + 20 片滤布（额外赠送）", size: 20, font: CN_FONT })] }),
      new Paragraph({ children: [new TextRun({ text: "✅ 基础工具 + 英文操作手册", size: 20, font: CN_FONT })] }),

      new Paragraph({ text: "" }),
      new Paragraph({ children: [new TextRun({ text: "条 款 说 明", bold: true, size: 24, color: HAONUO_RED, font: CN_FONT })] }),
      new Paragraph({ children: [new TextRun({ text: "1. 贸易术语：FOB 青岛，中国", size: 20, font: CN_FONT })] }),
      new Paragraph({ children: [new TextRun({ text: "2. 付款方式：30% 定金 ($2,760) — 视频通话 + 形式发票确认后支付；70% 余款 ($6,440) — 买方看到成品操作视频 + 装箱视频后，发货前支付", size: 20, font: CN_FONT })] }),
      new Paragraph({ children: [new TextRun({ text: "3. 付款方式：仅接受公司银行转账", size: 20, font: CN_FONT })] }),
      new Paragraph({ children: [new TextRun({ text: "4. 交货：定金收到后 15-25 工作日", size: 20, font: CN_FONT })] }),
      new Paragraph({ children: [new TextRun({ text: "5. 质保：1 年保修 + 终身技术支持", size: 20, font: CN_FONT })] }),

      new Paragraph({ text: "" }),
      new Paragraph({ children: [new TextRun({ text: "银 行 信 息", bold: true, size: 24, color: HAONUO_RED, font: CN_FONT })] }),
      makeTable([
        [{ text: "项目" }, { text: "详情" }],
        [{ text: "公司名称" }, { text: "山东浩诺机械设备集团有限公司\nShandong Haonuo Machinery Equipment Group Co., Ltd." }],
        [{ text: "开户银行" }, { text: "__________________________" }],
        [{ text: "银行账号" }, { text: "__________________________" }],
        [{ text: "SWIFT 代码" }, { text: "__________________________" }],
        [{ text: "银行地址" }, { text: "__________________________" }]
      ], [30, 70]),

      new Paragraph({ text: "" }),
      new Paragraph({ text: "" }),

      makeTable([
        [{ text: "买 方 确 认：________________________", bold: true }, { text: "卖 方 确 认：________________________", bold: true }],
        [{ text: "姓名：Emmanuel" }, { text: "姓名：Eason\n山东浩诺机械设备集团有限公司" }],
        [{ text: "日期：________________" }, { text: "日期：________________" }],
        [{ text: "盖章：________________" }, { text: "盖章：________________" }]
      ], [50, 50]),
    ]
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync("d:\\Users\\YYJ\\Documents\\Trae\\形式发票_HN426_Emmanuel_中文版.docx", buffer);
  console.log("中文版 P/I 生成成功!");
});
