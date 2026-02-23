const axios = require('axios');

const LINE_NOTIFY_API = 'https://notify-api.line.me/api/notify';

// Severity emoji mapping
const SEVERITY_EMOJI = {
  high: '🚨🚨🚨',
  medium: '⚠️',
  low: 'ℹ️'
};

// Domain emoji mapping (same as classifier)
const DOMAIN_EMOJI = {
  Safety: '🔴',
  Mobility: '🚗',
  Water: '💧',
  Environment: '🌿',
  Energy: '⚡',
  Infrastructure: '🏗️',
  Healthcare: '🏥'
};

function formatNotifyMessage(classification) {
  const severityEmoji = SEVERITY_EMOJI[classification.severity] || 'ℹ️';
  const domainEmoji = DOMAIN_EMOJI[classification.domain] || '📍';
  const severityText = classification.severity.toUpperCase();

  // Format timestamp
  const date = new Date(classification.timestamp);
  const thaiDate = date.toLocaleDateString('th-TH', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
  const thaiTime = date.toLocaleTimeString('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  const message = `${severityEmoji} แจ้งเตือน Smart City AI ${severityEmoji}
━━━━━━━━━━━━━━━━━━
${domainEmoji} โดเมน: ${classification.domain}
📊 ความรุนแรง: ${severityText}
📍 สรุป: ${classification.summary}
🏢 หน่วยงาน: ${classification.department}
⏱️ เวลาตอบสนอง: ${classification.estimated_response}
🤖 AI Action: ${classification.ai_action}
━━━━━━━━━━━━━━━━━━
🔖 Ref: ${classification.ref_id}
🕐 ${thaiDate} ${thaiTime}`;

  return message;
}

async function sendNotify(classification) {
  const token = process.env.LINE_NOTIFY_TOKEN;

  // Check if token is set and not a placeholder
  if (!token || token === 'xxxxx' || token.length < 20) {
    const message = formatNotifyMessage(classification);
    console.log('\n[SIMULATED NOTIFY] ────────────────────');
    console.log(message);
    console.log('───────────────────────────────────────\n');
    return { simulated: true, message };
  }

  try {
    const message = formatNotifyMessage(classification);

    const response = await axios.post(
      LINE_NOTIFY_API,
      new URLSearchParams({ message }),
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );

    console.log('✅ Line Notify sent:', classification.ref_id);
    return { success: true, response: response.data };

  } catch (error) {
    console.error('❌ Line Notify Error:', error.message);

    // Fallback to console log
    const message = formatNotifyMessage(classification);
    console.log('\n[NOTIFY FAILED — SIMULATED] ───────────');
    console.log(message);
    console.log('───────────────────────────────────────\n');

    return { success: false, error: error.message, simulated: true };
  }
}

// Only send notify for high and medium severity
async function notifyIfNeeded(classification) {
  if (classification.severity === 'high' || classification.severity === 'medium') {
    return await sendNotify(classification);
  } else {
    console.log(`ℹ️ Low severity incident ${classification.ref_id} — no notify sent`);
    return { skipped: true, reason: 'low severity' };
  }
}

module.exports = {
  sendNotify,
  notifyIfNeeded,
  formatNotifyMessage
};
