# 🏙️ Smart & Safe City — Demo Readiness Checklist

## ✅ Pre-Demo Verification (5 minutes before demo)

### 1. **Check Railway Status**
```bash
# Test health endpoint
curl https://smart-city-bot-production.up.railway.app/api/health
```

**Expected Response:**
```json
{
  "status": "ok",
  "uptime": 12345,
  "incidents": X,
  "timestamp": "2026-02-23T..."
}
```

### 2. **Verify Dashboard Loads**
Open in browser: https://smart-city-bot-production.up.railway.app

**Should see:**
- ✅ Dashboard loads within 2 seconds
- ✅ Metrics panel shows numbers (even if zeros)
- ✅ Recent incidents list (may be empty)
- ✅ Simulation panel at bottom

### 3. **Test AI Classification (Critical!)**
In the Simulation Panel, send:
```
ท่อน้ำแตกหน้าบ้าน น้ำไหลแรงมาก
```

**Expected Result (within 3 seconds):**
- ✅ New incident appears in left panel
- ✅ Domain: Water 💧
- ✅ Severity: HIGH (red badge)
- ✅ Metrics update (Total +1, High +1)

### 4. **Test Line Bot (If using real messaging)**
Send Line message to your bot:
```
ไฟถนนดับทั้งซอย มืดมาก
```

**Expected Result:**
- ✅ Receive Flex Message reply within 3-5 seconds
- ✅ Shows Energy ⚡ domain
- ✅ Shows Medium severity
- ✅ Incident appears on dashboard

---

## 🔍 Live Monitoring During Demo

### **Dashboard URL (Keep Open)**
https://smart-city-bot-production.up.railway.app

### **Railway Logs (Keep Open in Background Tab)**
1. Go to Railway dashboard
2. Click your project → Deployments
3. Click latest deployment → Deploy Logs
4. Keep this tab open to monitor real-time activity

**What to watch for:**
- ✅ `📨 Message from simulation: "..."`
- ✅ `🤖 Classifying with Claude AI...`
- ✅ `✅ Classified in XXXms: Domain / severity`
- ✅ `💾 Logged to memory: REF-XXXXXX`

**Red flags:**
- ❌ No logs appearing when you send test
- ❌ `❌ AI Classification Error: 401` → API key expired
- ❌ `Application failed to respond` → App crashed

---

## 🎬 Demo Script (15-20 minutes)

### **Introduction (2 min)**
"This is a Smart & Safe City system powered by Claude AI. It automatically classifies citizen reports, routes them to the right department, and provides instant feedback."

### **Live Demo Flow (10-15 min)**

#### **Test 1: Water Emergency (High Severity)**
**Thai:** `ท่อน้ำแตกหน้าบ้าน ซอยสาทร 11 น้ำไหลแรงมาก`
**English:** "Water pipe burst in front of house, Sathorn Soi 11, water flowing very strong"

**Point out:**
- AI classifies as **Water 💧 / HIGH**
- Generates reference ID (e.g., WAT-A3B9C2)
- Estimated response: 30-60 minutes
- Department: กรุงเทพมหานคร - ประปา
- Metrics update instantly (High +1, Total +1)

#### **Test 2: Traffic Accident (High Severity)**
**Thai:** `รถชนกัน 3 คัน แยกอโศก มีคนเจ็บ 2 คน`
**English:** "3 cars collided at Asoke intersection, 2 people injured"

**Point out:**
- AI classifies as **Safety 🚨 / HIGH**
- AI Action: "Immediate emergency response — Dispatch ambulance + police"
- Response time: 15-30 minutes (fastest)
- Notice how it understands urgency from "people injured"

#### **Test 3: Garbage Problem (Low Severity)**
**Thai:** `ขยะกองโตมาก หน้าตลาดบางรัก ส่งกลิ่นเหม็น 3 วันแล้ว`
**English:** "Large garbage pile in front of Bang Rak market, smells bad for 3 days"

**Point out:**
- AI classifies as **Environment 🌳 / LOW**
- Department: สำนักงานสิ่งแวดล้อม
- Response time: 2-3 days
- Notice severity is lower but still tracked

#### **Test 4: Street Lights Out (Medium Severity)**
**Thai:** `ไฟถนนดับทั้งซอย ลาดพร้าว 71 มืดมากอันตราย`
**English:** "All street lights out in the alley, Lat Phrao 71, very dark and dangerous"

**Point out:**
- AI classifies as **Energy ⚡ / MEDIUM**
- AI understands context: "dark = dangerous" affects severity
- Response time: 2-3 hours
- Notice how metrics now show distribution across domains

#### **Test 5: Air Pollution (Medium Severity)**
**Thai:** `ฝุ่น PM2.5 สูงมากวันนี้ หายใจลำบาก ตาแสบ`
**English:** "PM2.5 very high today, difficult to breathe, eyes burning"

**Point out:**
- AI classifies as **Environment 🌳 / MEDIUM**
- Notice how AI differentiates: garbage = low, air pollution = medium
- Understands health impact from symptoms mentioned

### **Highlight Key Features (3 min)**

**1. Real-time Dashboard**
- Shows live statistics
- Updates instantly when new incidents arrive
- Color-coded severity system

**2. AI Intelligence**
- Understands Thai language naturally
- Extracts location, severity, urgency
- Generates professional replies
- Routes to correct department

**3. Multi-Domain Classification**
7 domains: Safety, Mobility, Water, Environment, Energy, Infrastructure, Healthcare

**4. Production-Ready Architecture**
- Built on Claude Sonnet 4
- Scales to handle thousands of reports
- Graceful error handling
- In-memory + optional Google Sheets logging

---

## 🚨 Troubleshooting Quick Reference

| Issue | Quick Fix |
|-------|-----------|
| Dashboard won't load | Check Railway health endpoint first |
| Simulation not working | Check Railway Deploy Logs for errors |
| AI returning fallback classifications | API key expired — update in Railway env vars |
| Line messages not arriving | Check webhook URL in Line console |
| Line replies failing | Normal for webhook retries — check logs |
| Metrics not updating | Hard refresh browser (Cmd+Shift+R) |
| Everything stopped working | Check Railway status — app may have crashed |

### **Emergency Recovery Steps**
1. Go to Railway dashboard
2. Click "Redeploy" on latest deployment
3. Wait 2-3 minutes for app to restart
4. Test health endpoint
5. Test simulation panel

---

## 📊 Demo Success Metrics

After demo, you can show:
- **Total Incidents Processed:** Check dashboard "Total Reports"
- **Response Distribution:** High vs Medium vs Low
- **Domain Coverage:** Which domains were tested
- **AI Response Time:** Typically 1-3 seconds per classification

---

## 🔒 Security Notes for Production

**Current Setup (Demo Mode):**
- ✅ API keys stored in Railway environment variables
- ✅ Graceful degradation for optional services
- ✅ No sensitive data stored (in-memory only)
- ✅ Line webhook signature verification enabled

**If Moving to Production:**
- Add rate limiting
- Add authentication for dashboard
- Enable Google Sheets for persistent storage
- Set up Line Notify for staff alerts
- Add monitoring/alerting (e.g., Sentry, Better Uptime)
- Consider database instead of in-memory storage

---

## 📱 Line Bot Testing Tips

**Before Demo:**
1. Clear chat history with bot (delete conversation)
2. Send test message to ensure bot responds
3. Screenshot the Flex Message for presentation backup

**During Demo:**
- Show Flex Message on phone/projector
- Point out professional formatting
- Highlight bilingual capability (Thai input → Thai reply)
- Show reference ID for tracking

**If Line fails during demo:**
- Fall back to simulation panel (always works)
- Explain: "This simulates what citizens would see on Line"

---

## 🎯 Key Talking Points

1. **Speed:** "Classification happens in 1-3 seconds — instant citizen feedback"
2. **Intelligence:** "AI understands context, severity, urgency — not just keywords"
3. **Scale:** "Can handle 1000s of reports daily with no human intervention"
4. **Cost:** "Powered by Claude API — ~$0.02 per report classification"
5. **Integration:** "Works with any channel: Line, web forms, mobile apps"
6. **Multilingual:** "Currently Thai, can expand to any language"
7. **Customizable:** "7 domains shown, can be tailored to any city's needs"

---

## ✅ Post-Demo Cleanup (Optional)

**Keep it running:**
- Railway stays live indefinitely on free plan
- No cleanup needed

**Start fresh for next demo:**
```bash
# Option 1: Clear incidents via API (keep app running)
curl -X POST https://smart-city-bot-production.up.railway.app/api/clear

# Option 2: Redeploy in Railway (full reset)
# Go to Railway → Deployments → Redeploy
```

**Note:** In-memory storage means incidents are cleared on every deployment/restart.

---

## 📞 Support Contacts

**If issues during demo:**
- Railway Status: https://railway.app/status
- Claude API Status: https://status.anthropic.com
- Line Platform Status: https://status.line.me

**Backup Demo Option:**
Run locally on laptop:
```bash
cd smart-city-bot
npm start
# Open http://localhost:3000
# Use simulation panel
```

---

**Demo URL:** https://smart-city-bot-production.up.railway.app
**GitHub:** https://github.com/jetlauncher/smart-city-bot
**Tech Stack:** Node.js + Express + Claude Sonnet 4 + Line Messaging API

🎉 **You're ready to demo!**
