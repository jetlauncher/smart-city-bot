const Anthropic = require('@anthropic-ai/sdk');

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Domain emoji mapping
const DOMAIN_EMOJI = {
  Safety: '🔴',
  Mobility: '🚗',
  Water: '💧',
  Environment: '🌿',
  Energy: '⚡',
  Infrastructure: '🏗️',
  Healthcare: '🏥'
};

// Generate ref ID
function generateRefId(domain) {
  const codes = {
    Safety: 'SAF',
    Mobility: 'MOB',
    Water: 'WTR',
    Environment: 'ENV',
    Energy: 'ENE',
    Infrastructure: 'INF',
    Healthcare: 'HCR'
  };
  const code = codes[domain] || 'SYS';
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${code}-${random}`;
}

// System prompt for Claude
const SYSTEM_PROMPT = `คุณคือ AI ผู้ช่วยของระบบ Smart City ที่จัดการข้อแจ้งเหตุจากประชาชน

ภารกิจของคุณ:
1. อ่านข้อความภาษาไทยจากประชาชน
2. จำแนกเหตุการณ์ตามโดเมน (domain) 7 ประเภท:
   - Safety (ความปลอดภัย): อาชญากรรม, บุกรุก, เหตุร้าย, อุบัติเหตุรุนแรง
   - Mobility (การจราจร): จราจร, ถนน, สัญญาณไฟ, ขนส่ง
   - Water (น้ำ/ประปา): น้ำ, ท่อ, น้ำท่วม, ประปา
   - Environment (สิ่งแวดล้อม): มลพิษ, ขยะ, เสียง, PM2.5, ต้นไม้
   - Energy (พลังงาน): ไฟฟ้า, ไฟถนน, ไฟดับ
   - Infrastructure (โครงสร้างพื้นฐาน): ถนนพัง, ทางเท้า, สะพาน, อาคาร
   - Healthcare (สาธารณสุข): สุขภาพ, โรค, สัตว์จรจัดอันตราย

3. กำหนดความรุนแรง (severity):
   - high: อันตรายต่อชีวิต, เร่งด่วน, กระทบคนจำนวนมาก
   - medium: ต้องแก้ไขเร็วแต่ไม่อันตรายทันที
   - low: ไม่เร่งด่วน จัดคิวได้

4. ระบุหน่วยงานที่รับผิดชอบ (ใช้ชื่อหน่วยงานไทยจริง)
5. เขียนข้อความตอบกลับประชาชนที่สุภาพ พร้อมหมายเลขอ้างอิง
6. แนะนำ AI Action ที่ควรทำ
7. ประมาณเวลาตอบสนอง

ตอบเป็น JSON เท่านั้น ตามรูปแบบนี้:
{
  "domain": "Water",
  "severity": "high",
  "department": "การประปานครหลวง + ทีมฉุกเฉิน",
  "reply_to_citizen": "ขอบคุณที่แจ้งครับ ระบบรับข้อมูลแล้ว กำลังส่งทีมซ่อม คาดว่าจะถึงภายใน 30 นาที หมายเลขอ้างอิง: {ref_id}",
  "summary": "ท่อน้ำแตก ซอยสาทร 11 น้ำไหลแรง",
  "ai_action": "ส่ง Line Notify ถึงทีมซ่อมประปา + ทีมฉุกเฉิน",
  "estimated_response": "ภายใน 30 นาที"
}

สำคัญ: ตอบเป็น JSON object เท่านั้น ห้ามใส่ข้อความอื่น`;

async function classifyReport(message, userId = 'unknown') {
  const refId = generateRefId('System'); // Temporary, will regenerate after classification

  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `ข้อความจากประชาชน: "${message}"\n\nจัดการข้อความนี้และตอบเป็น JSON โดยใช้หมายเลขอ้างอิง: {ref_id}`
        }
      ]
    });

    let jsonText = response.content[0].text.trim();

    // Strip markdown code blocks if present
    if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    }

    const classification = JSON.parse(jsonText);

    // Generate proper ref ID based on classified domain
    const properRefId = generateRefId(classification.domain);

    // Replace {ref_id} placeholder in reply
    if (classification.reply_to_citizen) {
      classification.reply_to_citizen = classification.reply_to_citizen.replace('{ref_id}', properRefId);
    }

    // Add metadata
    classification.ref_id = properRefId;
    classification.timestamp = new Date().toISOString();
    classification.original_message = message;
    classification.user_id = userId;
    classification.processed_by = 'Claude AI';
    classification.status = 'new';

    return classification;

  } catch (error) {
    console.error('❌ AI Classification Error:', error.message);

    // Fallback classification
    const fallbackRefId = generateRefId('Infrastructure');
    return {
      domain: 'Infrastructure',
      severity: 'medium',
      department: 'หน่วยงานที่เกี่ยวข้อง',
      reply_to_citizen: `ขอบคุณที่แจ้งครับ ระบบรับข้อมูลแล้ว เจ้าหน้าที่จะตรวจสอบและดำเนินการโดยเร็ว หมายเลขอ้างอิง: ${fallbackRefId}`,
      summary: message.substring(0, 100),
      ai_action: 'บันทึกข้อมูลและส่งต่อเจ้าหน้าที่',
      estimated_response: 'ภายใน 2 ชั่วโมง',
      ref_id: fallbackRefId,
      timestamp: new Date().toISOString(),
      original_message: message,
      user_id: userId,
      processed_by: 'Fallback System',
      status: 'new',
      error: 'AI classification failed, used fallback'
    };
  }
}

module.exports = {
  classifyReport,
  DOMAIN_EMOJI
};
