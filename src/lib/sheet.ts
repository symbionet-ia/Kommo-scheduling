import ExcelJS from "exceljs";
import { readTurnos } from "@/lib/excel";

export const SPREADSHEET_ID = "1MZt-VSsNu7tRRUGY_IgLwT4cFZ2NBWi0nyRlyz0AjVM";
export const SHEET_NAME = "HOJA CONECTADA CON KOMMO";

export async function readConnectedSheet() {
  const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/export?format=xlsx`;
  const response = await fetch(url, { cache: "no-store", redirect: "follow" });
  const contentType = response.headers.get("content-type") || "";

  if (!response.ok || contentType.includes("text/html")) {
    throw new Error(
      "No pude leer la Google Sheet. Tiene que estar compartida para que cualquiera con el enlace pueda verla.",
    );
  }

  const buffer = await response.arrayBuffer();
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);
  if (!workbook.getWorksheet(SHEET_NAME)) {
    throw new Error(`No encontré la hoja ${SHEET_NAME}.`);
  }

  const only = new ExcelJS.Workbook();
  const source = workbook.getWorksheet(SHEET_NAME)!;
  const copy = only.addWorksheet(SHEET_NAME);
  source.eachRow({ includeEmpty: true }, (row, rowNumber) => {
    const target = copy.getRow(rowNumber);
    for (let column = 1; column <= 8; column += 1) {
      const from = row.getCell(column);
      const to = target.getCell(column);
      to.value = from.value;
      to.numFmt = from.numFmt;
    }
    target.commit();
  });

  const parsed = await readTurnos((await only.xlsx.writeBuffer()) as ArrayBuffer);
  return {
    sheetName: SHEET_NAME,
    rows: parsed.rows,
  };
}
