# 🏙️ Smart & Safe City — Live Demo System

ระบบสาธิตเมืองอัจฉริยะแบบเรียลไทม์ที่รวม Line Bot + Claude AI + Dashboard แบบครบวงจร

## 📋 ภาพรวมระบบ

ระบบนี้แสดงให้เห็นถึงการทำงานของ Smart City AI แบบครบวงจร:

1. **ประชาชนแจ้งเหตุผ่าน Line Official Account** — ส่งข้อความภาษาไทย
2. **Claude AI จำแนกอัตโนมัติ** — วิเคราะห์โดเมน, ระดับความรุนแรง, หน่วยงาน
3. **Line Notify แจ้งเตือนเจ้าหน้าที่** — ส่งการแจ้งเตือนทันทีสำหรับเหตุการณ์สำคัญ
4. **Dashboard แสดงข้อมูลเรียลไทม์** — ติดตามทุกเหตุการณ์ในเมือง
5. **Google Sheets บันทึกข้อมูล** — เก็บประวัติทุกเหตุการณ์

## 🎯 การจำแนกโดเมน (7 ประเภท)

| โดเมน | ตัวอย่าง | สัญลักษณ์ |
|--------|----------|-----------|
| **Safety** (ความปลอดภัย) | อาชญากรรม, บุกรุก, อุบัติเหตุรุนแรง | 🔴 |
| **Mobility** (การจราจร) | จราจรติด, ถนนพัง, สัญญาณไฟ | 🚗 |
| **Water** (น้ำ/ประปา) | ท่อแตก, น้ำท่วม, น้ำประปา | 💧 |
| **Environment** (สิ่งแวดล้อม) | ขยะ, PM2.5, มลพิษ | 🌿 |
| **Energy** (พลังงาน) | ไฟฟ้า, ไฟถนน, ไฟดับ | ⚡ |
| **Infrastructure** (โครงสร้างพื้นฐาน) | ถนนพัง, ทางเท้า, สะพาน | 🏗️ |
| **Healthcare** (สาธารณสุข) | สุขภาพ, สัตว์อันตราย | 🏥 |

## 🚀 การติดตั้งและใช้งาน

### Level 1: Dashboard + AI Simulation (5 นาที — ไม่ต้องใช้ Line)

นี่คือวิธีที่เร็วที่สุดในการทดสอบระบบ เหมาะสำหรับการทดสอบ AI และ Dashboard

```bash
# 1. Clone หรือ download โปรเจกต์นี้
cd smart-city-bot

# 2. ติดตั้ง dependencies
npm install

# 3. สร้างไฟล์ .env (copy จาก .env.example)
cp .env.example .env

# 4. แก้ไขไฟล์ .env — ใส่เฉพาะ ANTHROPIC_API_KEY
# เปิดไฟล์ .env และใส่:
# ANTHROPIC_API_KEY=sk-ant-your-key-here

# 5. ทดสอบ AI ก่อน (optional)
npm test

# 6. เริ่มเซิร์ฟเวอร์
npm start

# 7. เปิดเบราว์เซอร์ไปที่
# http://localhost:3000
```

**วิธีใช้งาน:**
- เปิด Dashboard ในเบราว์เซอร์
- ดูที่ **Simulation Panel** (มุมขวาล่าง)
- พิมพ์ข้อความทดสอบ หรือกดปุ่ม Preset
- กด "🚀 ส่งจำลอง"
- ดูผลลัพธ์ปรากฏใน Dashboard

**Preset ทดสอบ:**
- 💧 ท่อน้ำแตก — Water/High
- 💡 ไฟถนนดับ — Energy/Medium
- 🚗 อุบัติเหตุ — Safety/High
- 🚨 บุกรุก — Safety/High
- 🗑️ ขยะ — Environment/Low
- 🌫️ PM2.5 — Environment/Medium

---

### Level 2: เพิ่ม Line Chatbot (+15 นาที)

เพิ่มการรับข้อความจาก Line Official Account

**ขั้นตอน:**

#### 1. สร้าง Line Official Account

1. ไปที่ https://developers.line.biz/
2. Login ด้วย Line account
3. Create a new provider (ใส่ชื่อองค์กรของคุณ)
4. Create a Messaging API channel:
   - Channel type: **Messaging API**
   - Provider: เลือก provider ที่สร้างไว้
   - Channel name: `Smart City Bot`
   - Channel description: `AI-powered city incident reporting`
   - Category: `Public Sector`
   - Subcategory: `Government`

#### 2. ดึง API Credentials

1. ไปที่ **Basic settings** tab:
   - Copy **Channel secret** → paste ใน `.env` เป็น `LINE_CHANNEL_SECRET`

2. ไปที่ **Messaging API** tab:
   - Scroll ลงไปหา **Channel access token**
   - คลิก **Issue** (ถ้ายังไม่มี)
   - Copy token → paste ใน `.env` เป็น `LINE_CHANNEL_ACCESS_TOKEN`

3. แก้ไขการตั้งค่าเพิ่มเติม (ใน Messaging API tab):
   - **Use webhook**: เปิด (ON)
   - **Auto-reply messages**: ปิด (OFF)
   - **Greeting messages**: ปิด (OFF)

#### 3. ตั้งค่า ngrok (สำหรับ localhost)

```bash
# ติดตั้ง ngrok (ถ้ายังไม่มี)
npm install -g ngrok

# เริ่ม ngrok (ในอีก terminal)
ngrok http 3000
```

คุณจะเห็น URL แบบนี้:
```
Forwarding   https://abc123.ngrok.io -> http://localhost:3000
```

Copy URL นั้น (ตัวอย่าง: `https://abc123.ngrok.io`)

#### 4. ตั้งค่า Webhook URL

1. กลับไปที่ Line Developers Console → **Messaging API** tab
2. หา **Webhook settings**
3. Webhook URL: ใส่ `https://abc123.ngrok.io/webhook`
   (แทนที่ `abc123` ด้วย URL จริงของคุณ)
4. คลิก **Update**
5. คลิก **Verify** — ควรขึ้น "Success"
6. เปิด **Use webhook** (toggle เป็นสีเขียว)

#### 5. ทดสอบ

1. Scan QR code ใน Messaging API tab → เพิ่มเพื่อนบอท
2. ส่งข้อความทดสอบ: `ท่อน้ำแตกหน้าบ้าน`
3. บอทควรตอบกลับภายใน 3-5 วินาที
4. เปิด Dashboard → เห็นเหตุการณ์ปรากฏใน "Real Incidents"

**หมายเหตุ:**
- ngrok ฟรีจะสร้าง URL ใหม่ทุกครั้งที่รีสตาร์ท → ต้องอัพเดท Webhook URL ใหม่
- สำหรับการนำเสนอจริง แนะนำให้ใช้ ngrok แบบเสียเงิน ($8/เดือน) หรือ deploy ไปที่ Railway/Render

---

### Level 3: เพิ่ม Line Notify (+5 นาที)

เพิ่มการแจ้งเตือนไปยังเจ้าหน้าที่

**ขั้นตอน:**

#### 1. สร้าง Line Notify Token

1. ไปที่ https://notify-bot.line.me/
2. Login ด้วย Line account
3. คลิก **My page** (มุมขวาบน)
4. Scroll ลงหา **Generate token**
5. ตั้งค่า:
   - Token name: `Smart City Alerts`
   - Select target:
     - **1-on-1 chat with LINE Notify** (ส่งให้ตัวเอง)
     - หรือ **Select group** (ถ้ามีกลุ่มเจ้าหน้าที่)
6. คลิก **Generate token**
7. **Copy token ทันที** (จะแสดงครั้งเดียว) → paste ใน `.env` เป็น `LINE_NOTIFY_TOKEN`

#### 2. ทดสอบ

1. Restart server: `npm start`
2. ส่งข้อความผ่าน Line Bot: `รถชนกัน 3 คัน มีคนเจ็บ`
3. คุณควรได้รับการแจ้งเตือนผ่าน Line Notify ภายใน 2 วินาที

**การแจ้งเตือนจะถูกส่งเมื่อ:**
- Severity = **high** (เร่งด่วนมาก)
- Severity = **medium** (ต้องดำเนินการเร็ว)
- Severity = **low** → **ไม่แจ้งเตือน** (แค่บันทึกเท่านั้น)

---

### Level 4: เพิ่ม Google Sheets (+10 นาที)

เพิ่มการบันทึกข้อมูลไปยัง Google Sheets

**ขั้นตอน:**

#### 1. สร้าง Google Cloud Project และ Service Account

1. ไปที่ https://console.cloud.google.com/
2. สร้าง Project ใหม่ (ตัวอย่าง: `smart-city-demo`)
3. ไปที่ **APIs & Services** → **Enable APIs and Services**
4. ค้นหา "Google Sheets API" → **Enable**
5. ไปที่ **Credentials** → **Create Credentials** → **Service Account**
6. ตั้งค่า:
   - Service account name: `smart-city-bot`
   - Role: **Editor**
7. คลิก **Done**
8. คลิกที่ Service Account ที่สร้าง → ไปที่ **Keys** tab
9. **Add Key** → **Create new key** → **JSON**
10. ดาวน์โหลดไฟล์ JSON

#### 2. ดึงข้อมูลจากไฟล์ JSON

เปิดไฟล์ JSON ที่ดาวน์โหลด → copy ค่าเหล่านี้ไปใส่ใน `.env`:

```
GOOGLE_SERVICE_ACCOUNT_EMAIL=xxxxx@xxxxx.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMII...\n-----END PRIVATE KEY-----"
```

**สำคัญ:** Private key จะมี `\n` แทนบรรทัดใหม่ — ต้องใส่ใน `.env` พร้อม quotes

#### 3. สร้าง Google Sheet

1. ไปที่ https://sheets.google.com/
2. สร้าง Spreadsheet ใหม่ (ชื่อ: `Smart City Incidents`)
3. เปลี่ยนชื่อ Tab แรกเป็น **Incidents**
4. ใส่ Header ในแถวแรก (A1:K1):
   ```
   Timestamp | Ref ID | Domain | Severity | Summary | Department | AI Action | Est. Response | Original Message | Processed By | Status
   ```

#### 4. Share Sheet กับ Service Account

1. คลิกปุ่ม **Share** (มุมขวาบน)
2. ใส่อีเมล Service Account (จาก `GOOGLE_SERVICE_ACCOUNT_EMAIL`)
3. สิทธิ์: **Editor**
4. คลิก **Send**

#### 5. ดึง Sheet ID

จาก URL ของ Google Sheet:
```
https://docs.google.com/spreadsheets/d/1abc123xyz/edit
                                      ^^^^^^^^^^
                                      นี่คือ Sheet ID
```

Copy Sheet ID → ใส่ใน `.env` เป็น `GOOGLE_SHEETS_ID`

#### 6. ทดสอบ

1. Restart server: `npm start`
2. ส่งข้อความทดสอบ
3. เปิด Google Sheet → ควรเห็นข้อมูลเพิ่มขึ้นอัตโนมัติ

---

## 📊 Dashboard Features

### 1. Stats Bar (บนสุด)
- **Cameras**: จำนวนกล้อง CCTV ที่เชื่อมต่อ
- **Sensors**: จำนวนเซ็นเซอร์ในเมือง
- **AI Processed**: จำนวนเหตุการณ์ที่ AI วิเคราะห์แล้ว
- **Alerts**: จำนวนการแจ้งเตือนที่ส่งไปหาเจ้าหน้าที่
- **Total Incidents**: จำนวนเหตุการณ์ทั้งหมด

### 2. Real Incidents Panel (ซ้าย)
- แสดงเหตุการณ์จริงที่มาจาก Line Bot หรือ Simulation
- เรียงลำดับจากใหม่สุด → เก่าสุด
- คลิกที่การ์ดเพื่อดูรายละเอียดเพิ่มเติม
- สีขอบซ้าย: แดง (high), เหลือง (medium), เขียว (low)

### 3. City Metrics Panel (กลาง)
- **Traffic Flow**: การจราจร 8 เขต (จำลอง)
- **Environment**: PM2.5, Noise, Temperature, Humidity (จำลอง)
- **Energy Grid**: การใช้ไฟฟ้า, Solar, Load (จำลอง)
- **Water System**: Level, Quality, Pressure (จำลอง)
- **CCTV AI Detection**: People, Vehicles, Anomalies (จำลอง)

**หมายเหตุ:** Metrics เหล่านี้เป็นการจำลองฝั่ง client เท่านั้น ไม่ใช่ข้อมูลจริงจากเซ็นเซอร์

### 4. AI Log Panel (ขวาบน)
- แสดง log แบบเรียลไทม์
- สีแสดงประเภท: เขียว (success), เหลือง (warning), แดง (error), เทา (info)
- Auto-scroll ไปที่ log ล่าสุด

### 5. Pipeline Status (ขวากลาง)
- แสดงสถานะของ 5 ขั้นตอนในระบบ:
  1. **COLLECT**: รับข้อมูลจากประชาชน
  2. **NORMALIZE**: จัดรูปแบบข้อมูล
  3. **ANALYZE**: วิเคราะห์ด้วย Claude AI
  4. **DECIDE**: ตัดสินใจหน่วยงานและความรุนแรง
  5. **ACT**: ส่งแจ้งเตือนและบันทึก

### 6. Simulation Panel (ขวาล่าง)
- พื้นที่กรอกข้อความทดสอบ
- 6 ปุ่ม Preset สำหรับทดสอบแต่ละโดเมน
- กด "🚀 ส่งจำลอง" เพื่อประมวลผล

---

## 🧪 การทดสอบ

### ทดสอบ AI เฉพาะ (ไม่ต้องเปิด Server)

```bash
npm test
```

จะทดสอบ 8 สถานการณ์:
1. ท่อน้ำแตก → Water/High
2. ไฟถนนดับ → Energy/Medium
3. รถชน → Safety/High
4. บุกรุก → Safety/High
5. ขยะ → Environment/Low
6. PM2.5 → Environment/Medium
7. จราจรติด → Mobility/Medium
8. สุนัขจรจัด → Healthcare/Medium

### ทดสอบผ่าน Dashboard

1. เปิด http://localhost:3000
2. ใช้ Simulation Panel
3. ทดสอบทุก Preset
4. ตรวจสอบว่าเหตุการณ์ปรากฏใน Real Incidents

### ทดสอบผ่าน Line Bot

1. เปิด Line chat กับบอท
2. ส่งข้อความต่างๆ
3. ตรวจสอบ:
   - ✅ บอทตอบภายใน 5 วินาที
   - ✅ ได้รับ Flex Message สวยงาม
   - ✅ มี Ref ID ในข้อความตอบ
   - ✅ เหตุการณ์ปรากฏใน Dashboard
   - ✅ ได้รับ Line Notify (ถ้า high/medium)

---

## 🎤 คู่มือการนำเสนอ (15-20 นาที)

### Pre-demo Checklist

- [ ] Server running (`npm start`)
- [ ] Dashboard open บนจอใหญ่
- [ ] ให้ Simulation รันไว้ 2 นาที (Dashboard จะดูมีชีวิต)
- [ ] มือถือพร้อม Line OA (ถ้าทำ Level 2)
- [ ] มือถือที่ 2 ในกลุ่มเจ้าหน้าที่ (ถ้าทำ Level 3)
- [ ] ทดสอบ 3 สถานการณ์ end-to-end แล้ว

### โครงสร้างการนำเสนอ

**[2 นาที] ปัญหา**
> "เมืองมีข้อมูลจากกล้อง 800+ ตัว เซ็นเซอร์ 2,000+ ตัว แต่ไม่เชื่อมกัน ไม่มี AI ช่วยวิเคราะห์ เจ้าหน้าที่ต้องคอยดูหน้าจอเป็น 20 หน้าจอ"

**[3 นาที] แสดง Dashboard**
- ชี้แต่ละส่วน: Incidents, Traffic, Environment, CCTV AI, System Log
- "นี่คือศูนย์สมองของเมือง ข้อมูลทุกโดเมนแสดงบนจอเดียว"

**[5 นาที] Live Demo**
- ส่งข้อความ: `"ท่อน้ำแตกหน้าบ้าน น้ำไหลแรง"`
- แสดง AI reply บนมือถือ (< 3 วินาที)
- แสดง Line Notify บนมือถือเจ้าหน้าที่
- แสดงเหตุการณ์ปรากฏใน Dashboard
- เน้น: **"ทั้งหมดอัตโนมัติ ไม่มีคนกดปุ่ม"**

**[3 นาที] หลายสถานการณ์**
- Fire: `"มีควันจากอาคาร ชั้น 5"`
- Traffic: `"รถชนแยกอโศก"`
- Environment: `"ฝุ่นหนามาก"`
- แสดงว่าแต่ละอันได้ domain + department + response time ที่แตกต่างกัน

**[3 นาที] สถาปัตยกรรม**
> "นี่คือแค่ 1 ระบบ จากทั้งหมด 20 โดเมน ที่เราวางแผนไว้"

แสดง blueprint document พร้อมทั้ง 20 โดเมน
อธิบายแผน phased: 24 เดือน เริ่มจาก Quick Win

**[2 นาที] Next Steps**
- Workshop จัดลำดับโดเมน — สัปดาห์หน้า
- เลือก Quick Win 1 ตัว — เริ่มสร้างจริง
- ตั้งทีม Phase 1

**Closing Line:**
> "สร้างต้นแบบนี้ใช้เวลา 2 วัน งบ 500 บาท ถ้าทำเต็มรูปแบบ 20 โดเมน ใน 24 เดือน เมืองนี้จะเป็น Smart City ที่ทำงานจริง ไม่ใช่แค่ PowerPoint"

---

## 🔧 API Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/webhook` | Line Bot webhook |
| `GET` | `/api/incidents?limit=50` | ดึงเหตุการณ์ล่าสุด |
| `GET` | `/api/stats` | ดึงสถิติ |
| `POST` | `/api/simulate` | ส่งจำลองเหตุการณ์ |
| `GET` | `/api/health` | Health check |
| `GET` | `/` | Dashboard (index.html) |

---

## 🐛 Troubleshooting

### ปัญหา: AI ตอบช้า / ไม่ตอบ

**สาเหตุ:**
- API key ไม่ถูกต้อง
- Rate limit

**แก้:**
```bash
# ตรวจสอบ API key
cat .env | grep ANTHROPIC_API_KEY

# ทดสอบ AI โดยตรง
npm test
```

### ปัญหา: Line Bot ไม่ตอบ

**สาเหตุ:**
- Webhook URL ไม่ถูกต้อง
- ngrok ปิดไป
- Channel Secret/Token ผิด

**แก้:**
1. ตรวจสอบ console log ของ server
2. Verify webhook ใน Line Developers Console
3. ตรวจสอบว่า ngrok ยังรันอยู่
4. ลอง restart server

### ปัญหา: Line Notify ไม่ส่ง

**สาเหตุ:**
- Token ผิด
- Severity เป็น `low` (ไม่แจ้งเตือน)

**แก้:**
1. ตรวจสอบ token ใน `.env`
2. ส่งข้อความ high/medium severity เท่านั้น
3. ดู console log — ถ้าเห็น `[SIMULATED NOTIFY]` แปลว่า token ไม่ถูกต้อง

### ปัญหา: Google Sheets ไม่บันทึก

**สาเหตุ:**
- Service Account ไม่มีสิทธิ์
- Private Key ผิดรูปแบบ
- Sheet ID ผิด

**แก้:**
1. ตรวจสอบว่า Share sheet กับ Service Account แล้ว (Editor)
2. ตรวจสอบว่า Private Key มี `\n` (ต้องใส่ใน quotes)
3. ตรวจสอบ Sheet ID จาก URL
4. ดู console log — ถ้าเห็น "using in-memory storage only" แปลว่าตั้งค่าไม่ครบ

**หมายเหตุ:** ถึงแม้ Sheets ไม่ทำงาน ระบบยังใช้ in-memory storage ได้ปกติ

---

## 📦 Tech Stack

- **Backend**: Node.js + Express
- **AI**: Claude Sonnet 4 (Anthropic API)
- **Chat**: Line Messaging API + @line/bot-sdk
- **Alerts**: Line Notify API
- **Database**: Google Sheets API + in-memory array
- **Dashboard**: Vanilla HTML/CSS/JS (no framework, no build)
- **Tunnel**: ngrok (development)
- **Deploy**: Railway / Render (production)

---

## 🚀 Deployment (Production)

### Option 1: Railway

1. ไปที่ https://railway.app/
2. Login ด้วย GitHub
3. **New Project** → **Deploy from GitHub repo**
4. เลือก repo นี้
5. Add environment variables (ทุกตัวใน `.env`)
6. Deploy
7. Copy URL → อัพเดท Line Webhook

### Option 2: Render

1. ไปที่ https://render.com/
2. Login ด้วย GitHub
3. **New** → **Web Service**
4. Connect repository
5. Settings:
   - Build Command: `npm install`
   - Start Command: `npm start`
6. Add environment variables
7. Deploy
8. Copy URL → อัพเดท Line Webhook

**ข้อดี:**
- URL ถาวร (ไม่เปลี่ยน)
- Auto-deploy เมื่อ push code
- Free tier เพียงพอสำหรับ demo

---

## 📄 License

MIT License — ใช้งานและดัดแปลงได้เสรี

---

## 💡 Tips

- **อย่าลืม restart server** ทุกครั้งที่แก้ `.env`
- **ngrok free tier** จะสร้าง URL ใหม่ทุกครั้งรีสตาร์ท → ใช้ paid plan ($8/mo) สำหรับ demo จริง
- **Claude API** มี rate limit — ถ้าทดสอบเยอะมาก อาจต้องรอ 1-2 นาที
- **Simulation Panel** ใช้ได้แม้ไม่มี Line — เหมาะสำหรับทดสอบออฟไลน์
- **Dashboard metrics** (traffic, environment ฯลฯ) เป็นการจำลอง — ไม่ใช่ข้อมูลจริง

---

## 🙏 Credits

Developed with ❤️ by **The Limitless Club**

Powered by:
- Claude AI (Anthropic)
- Line Platform
- Google Cloud
- Node.js Ecosystem

---

**มีคำถาม?** ติดต่อผู้พัฒนา หรือ open issue ใน GitHub repo
