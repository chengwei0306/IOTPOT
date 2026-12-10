'''c++
#include <WiFi.h>
#include <HTTPClient.h>
#include <SimpleDHT.h>

// --- WiFi 與 GAS 設定 ---
uint8_t bssid[] = {0x64, 0x29, 0x43, 0xb6, 0x4a, 0x31}; //cmd-->netsh wlan show networks mode=bssid
const char* ssid = "TAJH_device";  
const char* password = "d27557131";
String GAS_ID = "Your Key"; 
const char* groupName = "01"; // 設定你的組別編號 

// --- 引腳定義 ---
const int pinDHT11 = 15;      //const 是「常數」（Constant）的縮寫，用來宣告一個「在程式執行期間絕對不會改變數值」的變數
const int pinPhoto = 34;      //Photoresistor 光敏電阻
// const int pinsoil  = 36;      
const int pinLED   = 2;       
// const int pinPump  = 27;      

SimpleDHT11 dht11;

// --- 【測試專用】極短定時器 ---
unsigned long lastUploadTime = 0;            //unsigned long 是 C/C++ 等程式語言中的一種無號長整數資料型別，只儲存非負整數（0 與正整數）
// unsigned long lastPumpTime = 0;
const unsigned long uploadInterval = 5000;   // 每 5 秒上傳一次
// const unsigned long pumpInterval = 20000;    // 每 20 秒澆水一次
// const int pumpDuration = 1000;               // 測試時只抽水 1 秒，避免淹水

void setup() {
  Serial.begin(115200);
  pinMode(pinLED, OUTPUT);
  // pinMode(pinPump, OUTPUT);
  // // 預設關閉馬達 (低電位觸發繼電器請設 HIGH)
  // digitalWrite(pinPump, HIGH); 
  
  analogSetAttenuation(ADC_11db);

  WiFi.begin(ssid, password, 0, bssid);
  Serial.print("WiFi 連線中");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500); Serial.print(".");
  }
  Serial.println("\nWiFi 連線成功！");
}

void loop() {
  unsigned long now = millis();
  byte temperature = 0, humidity = 0;
  int lightValue = analogRead(pinPhoto);
  // int soilValue = analogRead(pinsoil);

  // --- 1. 補燈即時測試 ---
  // 用手遮住光敏電阻，LED 應該立刻亮起
  if (lightValue > 1000) { 
    digitalWrite(pinLED, HIGH);
  } else { 
    digitalWrite(pinLED, LOW);
  }

  // --- 2. 抽水馬達 () ---
  // if (now - lastPumpTime >= pumpInterval) {
  //   Serial.println(">>> [測試] 啟動馬達！");
  //   digitalWrite(pinPump, LOW);  // 開啟
  //   delay(pumpDuration);         // 1秒
  //   digitalWrite(pinPump, HIGH); // 關閉
  //   lastPumpTime = now;
  // }

  // --- 3. 即時數據讀取與上傳 ---
  if (now - lastUploadTime >= uploadInterval) {
    int err = dht11.read(pinDHT11, &temperature, &humidity, NULL);
    
    Serial.print("光照: "); Serial.print(lightValue);
    Serial.print(" | 土壤: "); Serial.print(soilValue);
    
    if (err == SimpleDHTErrSuccess) {
      Serial.printf(" | 溫: %d C, 濕: %d %%\n", (int)temperature, (int)humidity);
      sendToGoogle((int)temperature, (int)humidity, lightValue, soilValue);
    } else {
      Serial.println(" | DHT11 讀取失敗");
    }
    lastUploadTime = now;
  }
}

void sendToGoogle(int t, int h, int l, int s) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    String url = "https://script.google.com/macros/s/" + GAS_ID + "/exec";
    
    // 拼接參數，加入 group 欄位
    url += "?group=" + String(groupName); 
    url += "&temp=" + String(t);
    url += "&hum=" + String(h);
    url += "&light=" + String(l);
    url += "&soil=" + String(s);
    
    Serial.print("正在上傳組別 "); Serial.print(groupName); Serial.println(" 的數據...");
    
    http.begin(url.c_str());
    http.setFollowRedirects(HTTPC_STRICT_FOLLOW_REDIRECTS);
    int httpCode = http.GET();
    
    if (httpCode > 0) {
      Serial.println("上傳成功！");
    } else {
      Serial.println("上傳失敗");
    }
    http.end();
  }
}
'''
