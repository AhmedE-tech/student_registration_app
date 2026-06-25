import { Student } from "../drizzle/schema";
import * as XLSX from "xlsx";
import { Document, Packer, Table, TableCell, TableRow, WidthType, VerticalAlign, Paragraph, TextRun, BorderStyle, AlignmentType } from "docx";
import PDFDocument from "pdfkit";

export async function generateExcelFile(students: Student[], className: string): Promise<Buffer> {
  // Create a new workbook
  const wb = XLSX.utils.book_new();

  // Prepare data for Excel with title
  const titleRow = [["كشف الفصل: " + className]];
  const headerRow = [["X", "اسم الطالب", "رقم الموبيل الطالب", "رقم الموبيل ولي الامر", "اسم المدرسة", "المحل"]];
  const dataRows = students.map((student, index) => [
    index + 1,
    student.studentName,
    student.studentPhone,
    student.parentPhone,
    student.schoolName,
    student.address,
  ]);

  // Combine all data
  const allData = [...titleRow, [], ...headerRow, ...dataRows];

  // Create worksheet
  const ws = XLSX.utils.aoa_to_sheet(allData);

  // Set column widths
  ws["!cols"] = [
    { wch: 5 },  // X
    { wch: 20 }, // Student Name
    { wch: 18 }, // Student Phone
    { wch: 18 }, // Parent Phone
    { wch: 20 }, // School Name
    { wch: 25 }, // Address
  ];

  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(wb, ws, "الطلاب");

  // Write to buffer
  const buffer = XLSX.write(wb, { bookType: "xlsx", type: "buffer" });
  return buffer as Buffer;
}

export async function generateDOCFile(students: Student[], className: string): Promise<Buffer> {
  // Create table rows with professional styling
  const borderStyle = {
    top: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
    bottom: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
    left: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
    right: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
  };

  // Create header row with professional styling (RTL: columns reversed)
  const headerRow = new TableRow({
    children: [
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text: "المحل", bold: true, size: 22 })] })],
        width: { size: 17, type: WidthType.PERCENTAGE },
        verticalAlign: VerticalAlign.CENTER,
        borders: borderStyle,
        shading: { fill: "D3D3D3" },
      }),
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text: "اسم المدرسة", bold: true, size: 22 })] })],
        width: { size: 17, type: WidthType.PERCENTAGE },
        verticalAlign: VerticalAlign.CENTER,
        borders: borderStyle,
        shading: { fill: "D3D3D3" },
      }),
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text: "رقم الموبيل ولي الامر", bold: true, size: 22 })] })],
        width: { size: 18, type: WidthType.PERCENTAGE },
        verticalAlign: VerticalAlign.CENTER,
        borders: borderStyle,
        shading: { fill: "D3D3D3" },
      }),
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text: "رقم الموبيل الطالب", bold: true, size: 22 })] })],
        width: { size: 18, type: WidthType.PERCENTAGE },
        verticalAlign: VerticalAlign.CENTER,
        borders: borderStyle,
        shading: { fill: "D3D3D3" },
      }),
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text: "اسم الطالب", bold: true, size: 22 })] })],
        width: { size: 20, type: WidthType.PERCENTAGE },
        verticalAlign: VerticalAlign.CENTER,
        borders: borderStyle,
        shading: { fill: "D3D3D3" },
      }),
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text: "X", bold: true, size: 22 })] })],
        width: { size: 10, type: WidthType.PERCENTAGE },
        verticalAlign: VerticalAlign.CENTER,
        borders: borderStyle,
        shading: { fill: "D3D3D3" },
      }),
    ],
  });

  // Create student rows with RTL layout (columns reversed)
  const studentRows = students.map((student, index) =>
    new TableRow({
      children: [
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: student.address, size: 20 })] })],
          verticalAlign: VerticalAlign.CENTER,
          borders: borderStyle,
        }),
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: student.schoolName, size: 20 })] })],
          verticalAlign: VerticalAlign.CENTER,
          borders: borderStyle,
        }),
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: student.parentPhone, size: 20 })] })],
          verticalAlign: VerticalAlign.CENTER,
          borders: borderStyle,
        }),
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: student.studentPhone, size: 20 })] })],
          verticalAlign: VerticalAlign.CENTER,
          borders: borderStyle,
        }),
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: student.studentName, size: 20 })] })],
          verticalAlign: VerticalAlign.CENTER,
          borders: borderStyle,
        }),
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: (index + 1).toString(), size: 20 })] })],
          verticalAlign: VerticalAlign.CENTER,
          borders: borderStyle,
        }),
      ],
    })
  );

  // Create document with professional title and formatting
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            children: [new TextRun({ text: "كشف الفصل: " + className, bold: true, size: 32 })],
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
          }),
          new Paragraph({
            children: [new TextRun({ text: " ", size: 20 })],
            spacing: { after: 200 },
          }),
          new Table({
            rows: [headerRow, ...studentRows],
            width: { size: 100, type: WidthType.PERCENTAGE },
          }),
        ],
      },
    ],
  });

  // Generate buffer
  const buffer = await Packer.toBuffer(doc);
  return buffer;
}

export async function generatePDFFile(students: Student[], className: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margin: 40,
      });

      const chunks: Buffer[] = [];

      doc.on("data", (chunk: Buffer) => {
        chunks.push(chunk);
      });

      doc.on("end", () => {
        resolve(Buffer.concat(chunks));
      });

      doc.on("error", (err: Error) => {
        reject(err);
      });

      // Add title
      doc.fontSize(18).font("Helvetica-Bold").text("كشف الفصل: " + className, { align: "center" });
      doc.moveDown(0.5);

      // Table dimensions
      const colWidths = [40, 120, 110, 110, 120, 120];
      const rowHeight = 30;
      const startX = 40;
      const startY = doc.y + 10;

      // Draw header row
      const headers = ["المحل", "اسم المدرسة", "رقم الموبيل ولي الامر", "رقم الموبيل الطالب", "اسم الطالب", "X"];
      let currentX = startX;
      let currentY = startY;

      // Draw header background
      doc.rect(startX, currentY, colWidths.reduce((a, b) => a + b, 0), rowHeight).fill("#D3D3D3");

      // Draw header text
      doc.fillColor("#000000").fontSize(11).font("Helvetica-Bold");
      headers.forEach((header, index) => {
        doc.text(header, currentX, currentY + 8, { width: colWidths[index], align: "center" });
        currentX += colWidths[index];
      });

      // Draw data rows
      doc.fontSize(10).font("Helvetica");
      currentY += rowHeight;

      students.forEach((student, rowIndex) => {
        const rowData = [student.address, student.schoolName, student.parentPhone, student.studentPhone, student.studentName, (rowIndex + 1).toString()];
        currentX = startX;

        // Draw row border
        doc.strokeColor("#000000").lineWidth(0.5);
        doc.rect(startX, currentY, colWidths.reduce((a, b) => a + b, 0), rowHeight).stroke();

        // Draw cell borders and text
        rowData.forEach((cell, colIndex) => {
          doc.rect(currentX, currentY, colWidths[colIndex], rowHeight).stroke();
          doc.fillColor("#000000").text(cell.substring(0, 20), currentX + 5, currentY + 8, { width: colWidths[colIndex] - 10, align: "center" });
          currentX += colWidths[colIndex];
        });

        currentY += rowHeight;

        // Add new page if needed
        if (currentY > doc.page.height - 60) {
          doc.addPage();
          currentY = 40;
        }
      });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}
