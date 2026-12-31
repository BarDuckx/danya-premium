const SHEET_NAME = "Логи";

function doGet(e) {
  return saveEvent_(e && e.parameter ? e.parameter : {});
}

function doPost(e) {
  let data = {};
  try {
    data = JSON.parse(e.postData.contents || "{}");
  } catch (error) {
    return ContentService.createTextOutput("Invalid JSON");
  }
  return saveEvent_(data);
}

function saveEvent_(data) {
  try {
    const allowed = ["yes", "think", "yes_after_prompt", "still_thinking", "connection_test"];
    if (!allowed.includes(data.choice)) {
      return ContentService.createTextOutput("Invalid choice");
    }

    // Скрипт должен быть создан из Google Таблицы: Расширения → Apps Script.
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    if (!spreadsheet) {
      throw new Error("Таблица не найдена. Откройте Apps Script через меню Расширения самой Google Таблицы.");
    }

    let sheet = spreadsheet.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = spreadsheet.insertSheet(SHEET_NAME);
      sheet.appendRow(["Дата и время (UTC)", "Действие", "Описание", "Страница"]);
      sheet.setFrozenRows(1);
    }

    sheet.appendRow([
      data.createdAt || new Date().toISOString(),
      String(data.choice),
      String(data.detail || (data.choice === "connection_test" ? "Проверка подключения" : "")).slice(0, 120),
      String(data.page || "Danya Premium").slice(0, 40)
    ]);

    return ContentService.createTextOutput("OK");
  } catch (error) {
    console.error(error);
    return ContentService.createTextOutput("ERROR: " + error.message);
  }
}