# 🚀 Smart City Demo — Quick Reference Card

## 🔗 Essential Links

| Resource | URL |
|----------|-----|
| **Live Dashboard** | https://smart-city-bot-production.up.railway.app |
| **Health Check** | https://smart-city-bot-production.up.railway.app/api/health |
| **Line Webhook** | https://smart-city-bot-production.up.railway.app/webhook |
| **GitHub Repo** | https://github.com/jetlauncher/smart-city-bot |
| **Railway Dashboard** | https://railway.app/dashboard |
| **Line Developers** | https://developers.line.biz/console |

---

## ⚡ Quick Commands

### **Pre-Demo Health Check**
```bash
cd /Users/jedijiratritarn/Claude\ Projects/smart-city-bot
./monitor.sh
```

### **Test Health Endpoint**
```bash
curl https://smart-city-bot-production.up.railway.app/api/health
```

### **Test Simulation API**
```bash
curl -X POST https://smart-city-bot-production.up.railway.app/api/simulate \
  -H "Content-Type: application/json" \
  -d '{"message":"ท่อน้ำแตกหน้าบ้าน น้ำไหลแรงมาก"}'
```

### **Run Locally (Backup)**
```bash
cd smart-city-bot
npm start
# Opens at http://localhost:3000
```

---

## 🧪 Demo Test Cases (Copy-Paste Ready)

### **Water Emergency (High)**
```
ท่อน้ำแตกหน้าบ้าน ซอยสาทร 11 น้ำไหลแรงมาก
```

### **Traffic Accident (High)**
```
รถชนกัน 3 คัน แยกอโศก มีคนเจ็บ 2 คน
```

### **Street Lights Out (Medium)**
```
ไฟถนนดับทั้งซอย ลาดพร้าว 71 มืดมากอันตราย
```

### **Air Pollution (Medium)**
```
ฝุ่น PM2.5 สูงมากวันนี้ หายใจลำบาก ตาแสบ
```

### **Garbage Problem (Low)**
```
ขยะกองโตมาก หน้าตลาดบางรัก ส่งกลิ่นเหม็น 3 วันแล้ว
```

### **Stray Dogs (Medium)**
```
สุนัขจรจัดฝูงใหญ่ ดุมาก ข้างโรงเรียน เด็กๆ กลัว
```

### **Traffic Jam (Medium)**
```
จราจรติดมากแยกสีลม-สาทร รถไม่ขยับเลย
```

---

## 🎯 Expected Results

| Test Case | Domain | Severity | Response Time |
|-----------|--------|----------|---------------|
| Water pipe burst | Water 💧 | HIGH | 30-60 min |
| Traffic accident | Safety 🚨 | HIGH | 15-30 min |
| Street lights out | Energy ⚡ | MEDIUM | 2-3 hours |
| Air pollution | Environment 🌳 | MEDIUM | 4-6 hours |
| Garbage pile | Environment 🌳 | LOW | 2-3 days |
| Stray dogs | Healthcare 🏥 | MEDIUM | 1-2 days |
| Traffic jam | Mobility 🚗 | MEDIUM | 1-2 hours |

---

## 🚨 If Something Goes Wrong

### **Dashboard not loading**
```bash
# Check Railway status
curl https://smart-city-bot-production.up.railway.app/api/health

# If fails, redeploy in Railway dashboard
```

### **AI not classifying correctly**
- Check Railway → Environment Variables
- Verify `ANTHROPIC_API_KEY` is set correctly
- Check Deploy Logs for API errors

### **Line bot not responding**
- Verify webhook URL in Line Developers Console
- Check `LINE_CHANNEL_SECRET` and `LINE_CHANNEL_ACCESS_TOKEN` in Railway
- Look for "Invalid reply token" in logs (normal for retries)

### **Emergency: Everything broken**
```bash
# Run locally as backup
cd /Users/jedijiratritarn/Claude\ Projects/smart-city-bot
npm start
# Demo at http://localhost:3000 using simulation panel
```

---

## 📊 Key Metrics to Highlight

- **Speed:** 1-3 seconds per classification
- **Accuracy:** 7 domains, 3 severity levels
- **Cost:** ~$0.02 per report (Claude API)
- **Scale:** Handles 1000s daily
- **Availability:** 24/7 automated processing

---

## 🔐 Environment Variables (Railway)

These are already configured in Railway:

```bash
ANTHROPIC_API_KEY=sk-ant-api03-v5sZYa-...
LINE_CHANNEL_SECRET=c126f38e6e37bb660e014cde740416cb
LINE_CHANNEL_ACCESS_TOKEN=6Ztp9F+HmAe2gJfLbRNC7+...
```

**Note:** Never commit these to git — they're in `.env` (gitignored)

---

## 💡 Demo Flow (15 minutes)

1. **Show Dashboard** (2 min)
   - Open live URL
   - Explain real-time metrics
   - Show incident list

2. **Run 3-5 Tests** (10 min)
   - Use simulation panel
   - Show variety: high/medium/low severity
   - Show different domains
   - Highlight AI understanding

3. **Show Line Integration** (3 min)
   - Send message from phone
   - Show Flex Message reply
   - Explain citizen experience

4. **Q&A + Architecture** (5 min)
   - Tech stack overview
   - Scalability discussion
   - Cost breakdown

---

## 🎬 Opening Line

"This is a live demo of an AI-powered Smart City system. It automatically classifies citizen reports in Thai, routes them to the right department, and provides instant feedback. Let me show you how it works..."

---

**Last Updated:** 2026-02-23
**Demo URL:** https://smart-city-bot-production.up.railway.app
**Status:** 🟢 LIVE
