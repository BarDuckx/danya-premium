const SHEET_NAME = "Логи";

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || "{}");
    const allowed = ["yes", "think", "yes_after_prompt", "still_thinking"];
    if (!allowed.includes(data.choice)) {
      return ContentService.createTextOutput("Invalid choice");
    }

    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = spreadsheet.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = spreadsheet.insertSheet(SHEET_NAME);
      sheet.appendRow(["Дата и время (UTC)", "Действие", "Описание", "Страница"]);
      sheet.setFrozenRows(1);
    }

    sheet.appendRow([
      data.createdAt || new Date().toISOString(),
      data.choice,
      String(data.detail || "").slice(0, 120),
      String(data.page || "Danya Premium").slice(0, 40)
    ]);

    return ContentService.createTextOutput("OK");
  } catch (error) {
    console.error(error);
    return ContentService.createTextOutput("ERROR");
  }
}