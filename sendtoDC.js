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
  
  // 3. 寫入資料到該組別的工作表
  sheet.appendRow([new Date(), temp, hum, light, soil]);
  // 4. 發送資料到 Discord
  sendToDiscord(new Date(), temp, hum, light, soil);
  
  return ContentService.createTextOutput("組別 " + group + " 數據已同步！");
}

function trry(){
  sendToDiscord(new Date(), 31, 80, 4095, 1051);
}

function sendToDiscord(now, temp, hum, light, soil) {
  // ⚠️ 請記得替換成你自己的 Discord Webhook 網址
  var discordWebhookUrl = " "; 

  // 1. 判斷植物狀態（你可以根據需求自行調整數值區間）
  var status = "水分適中";
  var soilVal = Number(soil);
  if (soilVal < 1052) {
    status = "⚠️ 土壤過乾，請記得澆水！";
  } else if (soilVal > 3000) {
    status = "💧 水分充足 / 土壤較濕";
  }

  // 2. 格式化時間 (格式：2026/3/11 下午11:30:08)
  var formattedTime = Utilities.formatDate(now, "Asia/Taipei", "yyyy/M/d ahh:mm:ss");

  // 3. 組裝訊息內文
  var message = "【植物健康監測數據】\n" +
                "🌡️ 溫度\n" + (temp || "--") + " °C\n" +
                "💨 空氣濕度\n" + (hum || "--") + " %\n" +
                "🌱 土壤含水量\n" + (soil || "--") + "\n" +
                "💡 光敏值\n" + (light || "--") + "\n" +
                "📢 狀態提醒\n " + status + "\n" +
                "⏰ 回報時間：" + formattedTime;

  // 4. 設定發送封包
  var payload = JSON.stringify({
    "content": message
  });

  var options = {
    "method": "post",
    "contentType": "application/json",
    "payload": payload,
    "muteHttpExceptions": true
  };

  // 5. 發送請求
  try {
    UrlFetchApp.fetch(discordWebhookUrl, options);
  } catch (error) {
    Logger.log("Discord 發送失敗: " + error.toString());
  }
}
