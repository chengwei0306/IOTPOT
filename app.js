function doGet(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // 1. 接收參數 (新增 group 參數)
  var group = e.parameter.group || "Default"; // 如果沒傳，預設叫 Default
  var temp = e.parameter.temp;
  var hum = e.parameter.hum;
  var light = e.parameter.light;
  var soil = e.parameter.soil;
  
  // 2. 尋找對應的工作表，找不到就建立一個
  var sheet = ss.getSheetByName(group);
  if (!sheet) {
    sheet = ss.insertSheet(group);
    // 建立新表時順便寫入標題列
    sheet.appendRow(["時間", "溫度", "濕度", "光敏值", "土壤值"]);
  }
  
  // 3. 寫入資料到工作表
  sheet.appendRow([new Date(), temp, hum, light, soil]);
}
