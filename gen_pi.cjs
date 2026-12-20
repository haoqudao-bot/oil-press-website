const { Document, Packer, Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell, WidthType } = require("docx");
const fs = require("fs");

const HAONUO_RED = "C0392B";

function cell(text, opts = {}) {
  return new TableCell({
    width: opts.width ? { size: opts.width, type: WidthType.PERCENTAGE } : undefined,
    shading: opts.shading ? { fill: opts.shading } : undefined,
    children: [new Paragraph({
      alignment: opts.align || AlignmentType.LEFT,
      children: [new TextRun({ text, bold: opts.bold || false, color: opts.color || "000000", size: opts.size || 20, font: "Arial" })]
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
      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "SHANDONG HAONUO MACHINERY EQUIPMENT GROUP CO., LTD.", bold: true, size: 28, color: HAONUO_RED, font: "Arial" })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, shading: { fill: HAONUO_RED }, children: [new TextRun({ text: "PROFORMA INVOICE", bold: true, size: 36, color: "FFFFFF", font: "Arial" })] }),
      new Paragraph({ text: "" }),

      makeTable([
        [{ text: "Proforma No.:" }, { text: "PI-HN426-20261219" }, { text: "Date:" }, { text: "December 19, 2026" }],
        [{ text: "Buyer:" }, { text: "Emmanuel, Ghana\nWhatsApp: +233-XXX-XXXXXXX" }, { text: "Seller:" }, { text: "Shandong Haonuo Machinery Equipment Group Co., Ltd.\nQingzhou, Shandong, China\nWebsite: hydoilpress.com" }]
      ], [25, 25, 25, 25]),

      new Paragraph({ text: "" }),

      makeTable([
        [{ text: "No." }, { text: "Item Description" }, { text: "Model" }, { text: "Qty" }, { text: "Unit Price (USD)" }, { text: "Total (USD)" }],
        [{ text: "1", align: AlignmentType.CENTER }, { text: "Hydraulic Oil Press Machine (Single Barrel)" }, { text: "HN426 Simple", align: AlignmentType.CENTER }, { text: "1 Set", align: AlignmentType.CENTER }, { text: "$9,200.00", align: AlignmentType.RIGHT }, { text: "$9,200.00", align: AlignmentType.RIGHT }]
      ], [6, 32, 14, 10, 18, 20]),

      new Paragraph({ text: "" }),
      new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: "TOTAL FOB QINGDAO: $9,200.00 USD", bold: true, size: 24, color: HAONUO_RED, font: "Arial" })] }),
      new Paragraph({ text: "" }),

      new Paragraph({ children: [new TextRun({ text: "TECHNICAL SPECIFICATIONS — HN426 SIMPLE", bold: true, size: 24, color: HAONUO_RED, font: "Arial" })] }),
      makeTable([
        [{ text: "Parameter" }, { text: "Value" }],
        [{ text: "Pressing Force" }, { text: "500 Tonnes" }],
        [{ text: "System Pressure" }, { text: "70 MPa" }],
        [{ text: "Cake Surface Pressure" }, { text: "42 MPa" }],
        [{ text: "Tabung Press Inner Diameter" }, { text: "390 mm (customizable to 460mm)" }],
        [{ text: "Tabung Press Height" }, { text: "800 mm (customizable)" }],
        [{ text: "Cylinder Outer Diameter" }, { text: "426 mm" }],
        [{ text: "Motor Power" }, { text: "2.2 KW (380V/50Hz, customizable to 230V)" }],
        [{ text: "Hydraulic System" }, { text: "German dual-pump system, 70 MPa max" }],
        [{ text: "Machine Weight" }, { text: "2.4 Tonnes" }],
        [{ text: "Overall Dimensions" }, { text: "1200 x 1200 x 2750 mm" }],
        [{ text: "Hot-Press Cycle" }, { text: "30-40 min per batch" }],
        [{ text: "Cold-Press Cycle" }, { text: "~2 hours per batch" }],
        [{ text: "Barrel Type" }, { text: "Bar-type slotted tabung press (higher yield)" }],
        [{ text: "Daily Capacity (Hot, 8hr)" }, { text: "~1,600 kg" }]
      ], [40, 60]),

      new Paragraph({ text: "" }),
      new Paragraph({ children: [new TextRun({ text: "WHAT IS INCLUDED IN FOB PRICE", bold: true, size: 24, color: HAONUO_RED, font: "Arial" })] }),
      new Paragraph({ children: [new TextRun({ text: "✅ Motor 2.2 KW + Full German hydraulic pump station (70 MPa)", size: 20, font: "Arial" })] }),
      new Paragraph({ children: [new TextRun({ text: "✅ 2 standard cake moulds", size: 20, font: "Arial" })] }),
      new Paragraph({ children: [new TextRun({ text: "✅ Wooden crate + Customs export + Port loading (FOB Qingdao complete)", size: 20, font: "Arial" })] }),
      new Paragraph({ children: [new TextRun({ text: "✅ Standard spare seals + 20 pcs filter cloth (extra free)", size: 20, font: "Arial" })] }),
      new Paragraph({ children: [new TextRun({ text: "✅ Basic tools + Operation manual in English", size: 20, font: "Arial" })] }),
      new Paragraph({ children: [new TextRun({ text: "❌ Roaster / Steamer — separate item if needed", size: 20, font: "Arial" })] }),

      new Paragraph({ text: "" }),
      new Paragraph({ children: [new TextRun({ text: "TERMS & CONDITIONS", bold: true, size: 24, color: HAONUO_RED, font: "Arial" })] }),
      new Paragraph({ children: [new TextRun({ text: "1. Trade Term: FOB Qingdao, China", size: 20, font: "Arial" })] }),
      new Paragraph({ children: [new TextRun({ text: "2. Payment: 30% deposit ($2,760) after video call + P/I confirmed, 70% balance ($6,440) after buyer sees finished machine working + packing video, BEFORE shipment", size: 20, font: "Arial" })] }),
      new Paragraph({ children: [new TextRun({ text: "3. Payment Method: Bank transfer to company account only", size: 20, font: "Arial" })] }),
      new Paragraph({ children: [new TextRun({ text: "4. Delivery: 15-25 working days after deposit received", size: 20, font: "Arial" })] }),
      new Paragraph({ children: [new TextRun({ text: "5. Warranty: 1-year warranty covering all manufacturing defects + lifetime technical support. Spare parts available from stock.", size: 20, font: "Arial" })] }),

      new Paragraph({ text: "" }),
      new Paragraph({ children: [new TextRun({ text: "BANK INFORMATION (Please fill in)", bold: true, size: 24, color: HAONUO_RED, font: "Arial" })] }),
      makeTable([
        [{ text: "Field" }, { text: "Details" }],
        [{ text: "Company Name" }, { text: "Shandong Haonuo Machinery Equipment Group Co., Ltd." }],
        [{ text: "Bank Name" }, { text: "__________________________" }],
        [{ text: "Account Number" }, { text: "__________________________" }],
        [{ text: "SWIFT Code" }, { text: "__________________________" }],
        [{ text: "Bank Address" }, { text: "__________________________" }]
      ], [30, 70]),

      new Paragraph({ text: "" }),
      new Paragraph({ text: "" }),
      new Paragraph({ children: [new TextRun({ text: "CONFIRMED BY BUYER: ________________________", bold: true, font: "Arial" })] }),
      new Paragraph({ children: [new TextRun({ text: "Name: Emmanuel", font: "Arial" })] }),
      new Paragraph({ children: [new TextRun({ text: "Date: ________________", font: "Arial" })] }),
      new Paragraph({ text: "" }),
      new Paragraph({ children: [new TextRun({ text: "CONFIRMED BY SELLER: ________________________", bold: true, font: "Arial" })] }),
      new Paragraph({ children: [new TextRun({ text: "Name: Eason\nShandong Haonuo Machinery Equipment Group Co., Ltd.", font: "Arial" })] }),
      new Paragraph({ children: [new TextRun({ text: "Date: ________________", font: "Arial" })] }),
      new Paragraph({ children: [new TextRun({ text: "Stamp: ________________", font: "Arial" })] }),
    ]
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync("d:\\Users\\YYJ\\Documents\\Trae\\Proforma_Invoice_HN426_Emmanuel.docx", buffer);
  console.log("P/I generated!");
});
