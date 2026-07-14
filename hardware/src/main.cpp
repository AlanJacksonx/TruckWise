#include <Arduino.h>
#include <WiFi.h>
#include "esp_camera.h"
#include "esp_http_server.h"

// MAPEAMENTO DE PINOS (ESP32-S -> Câmera Vermelha)
#define PWDN_GPIO_NUM     -1
#define RESET_GPIO_NUM    -1
#define XCLK_GPIO_NUM     -1 // A placa vermelha tem cristal próprio
#define SIOD_GPIO_NUM     26 // SDA
#define SIOC_GPIO_NUM     27 // SCL

#define Y9_GPIO_NUM       35 // D7
#define Y8_GPIO_NUM       34 // D6
#define Y7_GPIO_NUM       39 // D5
#define Y6_GPIO_NUM       36 // D4
#define Y5_GPIO_NUM       19 // D3
#define Y4_GPIO_NUM       18 // D2
#define Y3_GPIO_NUM       5  // D1
#define Y2_GPIO_NUM       4  // D0

#define VSYNC_GPIO_NUM    25
#define HREF_GPIO_NUM     23
#define PCLK_GPIO_NUM     22

const char* ssid = "TruckCam-01";
const char* password = ""; // Sem senha para facilitar o teste

httpd_handle_t camera_httpd = NULL;

// Variáveis globais para guardar a foto isoladamente
uint32_t last_photo_size = 0;
bool last_capture_success = false;
uint8_t* global_photo_buf = NULL; // Guarda os bytes da foto

// Rota da Página Web Principal
esp_err_t index_handler(httpd_req_t *req) {
    String html = "<html><body style='background:#111;color:white;text-align:center;font-family:sans-serif; padding-top: 50px;'>"
                  "<h2>Painel de Diagnóstico TruckWise</h2>";
                  
    if (last_capture_success) {
        html += "<h1 style='color:#4CAF50;'>Última Foto: " + String(last_photo_size) + " bytes</h1>";
        html += "<img src='/photo.jpg?" + String(millis()) + "' style='max-width:100%; border:2px solid #555;' />";
        html += "<br><br><a href='/download'><button style='padding: 15px 30px; font-size: 18px; background-color: #2196F3; color: white; border: none; cursor: pointer;'>Baixar Imagem Crua</button></a>";
    } else {
        html += "<h1 style='color:#F44336;'>Falha ao Capturar (Verifique VSYNC/HREF/PCLK)</h1>";
    }
    
    html += "<br><br><p>A câmera tira uma foto sozinha a cada 3 segundos e salva na memória.</p>"
            "<button onclick='location.reload()' style='padding: 10px 20px; font-size: 16px;'>Atualizar Página</button>"
            "</body></html>";
            
    httpd_resp_set_type(req, "text/html");
    return httpd_resp_send(req, html.c_str(), html.length());
}

// Rota para Forçar o Download do Arquivo Cru
esp_err_t download_handler(httpd_req_t *req) {
    if (!last_capture_success || global_photo_buf == NULL) {
        httpd_resp_send_404(req);
        return ESP_FAIL;
    }
    httpd_resp_set_type(req, "application/octet-stream"); // Força o download
    httpd_resp_set_hdr(req, "Content-Disposition", "attachment; filename=\"camera_raw_dump.jpg\"");
    httpd_resp_set_hdr(req, "Access-Control-Allow-Origin", "*");
    return httpd_resp_send(req, (const char *)global_photo_buf, last_photo_size);
}

// Nova Rota: Serve apenas os bytes da foto salva na memória global
esp_err_t photo_handler(httpd_req_t *req) {
    if (!last_capture_success || global_photo_buf == NULL) {
        httpd_resp_send_404(req);
        return ESP_FAIL;
    }
    httpd_resp_set_type(req, "image/jpeg");
    httpd_resp_set_hdr(req, "Access-Control-Allow-Origin", "*");
    return httpd_resp_send(req, (const char *)global_photo_buf, last_photo_size);
}

void startCameraServer() {
    httpd_config_t config = HTTPD_DEFAULT_CONFIG();
    config.server_port = 80;

    httpd_uri_t index_uri = {
        .uri       = "/",
        .method    = HTTP_GET,
        .handler   = index_handler,
        .user_ctx  = NULL
    };
    
    httpd_uri_t photo_uri = {
        .uri       = "/photo.jpg",
        .method    = HTTP_GET,
        .handler   = photo_handler,
        .user_ctx  = NULL
    };

    httpd_uri_t download_uri = {
        .uri       = "/download",
        .method    = HTTP_GET,
        .handler   = download_handler,
        .user_ctx  = NULL
    };

    if (httpd_start(&camera_httpd, &config) == ESP_OK) {
        httpd_register_uri_handler(camera_httpd, &index_uri);
        httpd_register_uri_handler(camera_httpd, &photo_uri);
        httpd_register_uri_handler(camera_httpd, &download_uri);
    }
}

void setup() {
  Serial.begin(115200);
  Serial.println("\nInicializando Sistema TruckWise Camera Gateway...");

  global_photo_buf = (uint8_t*)malloc(30000); // Aloca 30KB na RAM para guardar a foto em segurança

  camera_config_t config;
  config.ledc_channel = LEDC_CHANNEL_0;
  config.ledc_timer = LEDC_TIMER_0;
  config.pin_d0 = Y2_GPIO_NUM;
  config.pin_d1 = Y3_GPIO_NUM;
  config.pin_d2 = Y4_GPIO_NUM;
  config.pin_d3 = Y5_GPIO_NUM;
  config.pin_d4 = Y6_GPIO_NUM;
  config.pin_d5 = Y7_GPIO_NUM;
  config.pin_d6 = Y8_GPIO_NUM;
  config.pin_d7 = Y9_GPIO_NUM;
  config.pin_xclk = XCLK_GPIO_NUM;
  config.pin_pclk = PCLK_GPIO_NUM;
  config.pin_vsync = VSYNC_GPIO_NUM;
  config.pin_href = HREF_GPIO_NUM;
  config.pin_sscb_sda = SIOD_GPIO_NUM;
  config.pin_sscb_scl = SIOC_GPIO_NUM;
  config.pin_pwdn = PWDN_GPIO_NUM;
  config.pin_reset = RESET_GPIO_NUM;
  
  // Voltando pra 10MHz que era o que deixava o loop() inicial feliz
  config.xclk_freq_hz = 10000000; 
  config.pixel_format = PIXFORMAT_JPEG;
  
  config.frame_size = FRAMESIZE_QVGA;
  config.jpeg_quality = 25;
  config.fb_count = 1;
  config.fb_location = CAMERA_FB_IN_DRAM;

  esp_err_t err = esp_camera_init(&config);
  if (err != ESP_OK) {
    Serial.printf("Falha na inicializacao da camera! Erro: 0x%x\n", err);
    while(true) { delay(1000); }
  }
  Serial.println("Câmera inicializada com sucesso!");

  Serial.println("Criando Rede Wi-Fi do Caminhão...");
  WiFi.softAP(ssid, password);
  
  IPAddress IP = WiFi.softAPIP();
  Serial.println("==================================================");
  Serial.print("REDE WI-FI PRONTA: ");
  Serial.println(ssid);
  Serial.print("ENDEREÇO DO PAINEL: http://");
  Serial.println(IP);
  Serial.println("==================================================");

  startCameraServer();
}

void loop() {
  // Agora a captura ocorre de forma totalmente independente e isolada da Internet
  camera_fb_t * fb = esp_camera_fb_get();
  
  if (!fb) {
      Serial.println("[LOOP] Falha ao capturar a imagem!");
      last_capture_success = false;
  } else {
      last_photo_size = fb->len;
      last_capture_success = true;
      
      // COPIA a foto para a nossa memória global segura (longe do chip Wi-Fi)
      if (last_photo_size < 30000 && global_photo_buf != NULL) {
          memcpy(global_photo_buf, fb->buf, last_photo_size);
      }
      
      Serial.printf("[LOOP] Foto tirada! Tamanho: %u bytes\n", last_photo_size);
      
      // Imprime o cabeçalho em HEX para vermos se os fios de dados (D0-D7) estão invertidos
      Serial.print("[HEX DUMP] ");
      for (int i = 0; i < 16 && i < fb->len; i++) {
          Serial.printf("%02X ", fb->buf[i]);
      }
      Serial.println();
      
      // Devolve a memória original pra câmera imediatamente
      esp_camera_fb_return(fb);
  }
  
  // Tira uma foto a cada 3 segundos
  delay(3000);
}
