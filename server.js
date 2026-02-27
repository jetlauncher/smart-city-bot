require('dotenv').config();
const path = require('path');
const express = require('express');
const line = require('@line/bot-sdk');
const { classifyReport, DOMAIN_EMOJI } = require('./ai-classifier');
const { notifyIfNeeded } = require('./line-notify');
const { initializeSheets, logIncident, getRecentIncidents, getStats } = require('./sheets-logger');

const app = express();
const PORT = process.env.PORT || 3000;

// Line Bot configuration
const lineConfig = {
  channelSecret: process.env.LINE_CHANNEL_SECRET || 'dummy-secret-for-dev',
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN || 'dummy-token-for-dev'
};

const lineClient = new line.messagingApi.MessagingApiClient({
  channelAccessToken: lineConfig.channelAccessToken
});

// Initialize Google Sheets
initializeSheets();

// IMPORTANT: Line middleware MUST come before express.json()
// Line needs raw body for signature verification
const lineMiddleware = line.middleware(lineConfig);

// Serve static files (dashboard)
app.use(express.static(path.join(__dirname, 'public')));

// Line webhook endpoint — uses Line middleware
app.post('/webhook', lineMiddleware, async (req, res) => {
  try {
    const events = req.body.events;

    // Process each event
    const results = await Promise.all(
      events.map(async (event) => {
        if (event.type !== 'message' || event.message.type !== 'text') {
          return null;
        }

        return handleTextMessage(event);
      })
    );

    res.json({ success: true, results });

  } catch (error) {
    console.error('❌ Webhook Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Handle text message from Line
async function handleTextMessage(event) {
  const startTime = Date.now();
  const userMessage = event.message.text;
  const userId = event.source.userId || 'unknown';
  const replyToken = event.replyToken;

  console.log(`\n📨 Message from ${userId}: "${userMessage}"`);

  try {
    // Step 1: Classify with AI
    console.log('🤖 Classifying with Claude AI...');
    const classification = await classifyReport(userMessage, userId);
    const classifyTime = Date.now() - startTime;
    console.log(`✅ Classified in ${classifyTime}ms: ${classification.domain} / ${classification.severity}`);

    // Step 2: Reply to citizen with Flex Message (non-blocking)
    console.log('💬 Replying to citizen...');
    try {
      const flexMessage = createFlexMessage(classification);
      await lineClient.replyMessage({
        replyToken: replyToken,
        messages: [flexMessage]
      });
      console.log('✅ Flex Message sent');
    } catch (flexError) {
      // Don't retry if reply fails - token might be invalid/expired
      console.error('❌ Reply failed:', flexError.message);
      if (flexError.message && flexError.message.includes('Invalid reply token')) {
        console.log('⚠️  Reply token already used - this is normal for webhook retries');
      }
      // Continue anyway - don't let reply failure block logging
    }

    // Step 3: Send Line Notify if needed (always happens even if reply failed)
    console.log('🔔 Checking if notify needed...');
    await notifyIfNeeded(classification);

    // Step 4: Log to Sheets + memory (always happens even if reply failed)
    console.log('💾 Logging incident...');
    await logIncident(classification);

    const totalTime = Date.now() - startTime;
    console.log(`⏱️ Total processing time: ${totalTime}ms\n`);

    return {
      ref_id: classification.ref_id,
      domain: classification.domain,
      severity: classification.severity,
      processing_time_ms: totalTime
    };

  } catch (error) {
    console.error('❌ Handle message error:', error);

    // Emergency fallback reply
    try {
      await lineClient.replyMessage({
        replyToken: replyToken,
        messages: [{
          type: 'text',
          text: 'ขออภัยครับ ระบบขัดข้อง กรุณาลองใหม่อีกครั้ง หรือติดต่อเจ้าหน้าที่โดยตรง'
        }]
      });
    } catch (replyError) {
      console.error('❌ Emergency reply failed:', replyError);
    }

    throw error;
  }
}

// Create Flex Message for citizen reply
function createFlexMessage(classification) {
  const domainEmoji = DOMAIN_EMOJI[classification.domain] || '📍';

  // Severity badge color
  const severityColors = {
    high: '#ef4444',
    medium: '#f59e0b',
    low: '#22c55e'
  };
  const severityColor = severityColors[classification.severity] || '#64748b';

  // Format timestamp
  const date = new Date(classification.timestamp);
  const thaiDateTime = date.toLocaleString('th-TH', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return {
    type: 'flex',
    altText: `Smart City AI: ${classification.ref_id}`,
    contents: {
      type: 'bubble',
      header: {
        type: 'box',
        layout: 'vertical',
        contents: [
          {
            type: 'text',
            text: '🏙️ Smart & Safe City',
            color: '#ffffff',
            weight: 'bold',
            size: 'lg'
          }
        ],
        backgroundColor: '#1B2A4A',
        paddingAll: '15px'
      },
      body: {
        type: 'box',
        layout: 'vertical',
        contents: [
          {
            type: 'box',
            layout: 'horizontal',
            contents: [
              {
                type: 'text',
                text: `${domainEmoji} ${classification.domain}`,
                weight: 'bold',
                size: 'xl',
                flex: 3
              },
              {
                type: 'text',
                text: classification.severity.toUpperCase(),
                color: '#ffffff',
                size: 'sm',
                weight: 'bold',
                align: 'center',
                backgroundColor: severityColor,
                paddingAll: '5px',
                cornerRadius: '5px',
                flex: 1
              }
            ],
            margin: 'none',
            spacing: 'sm'
          },
          {
            type: 'separator',
            margin: 'md'
          },
          {
            type: 'box',
            layout: 'vertical',
            contents: [
              {
                type: 'text',
                text: classification.reply_to_citizen || 'กำลังดำเนินการ',
                wrap: true,
                color: '#334155',
                margin: 'md'
              }
            ]
          },
          {
            type: 'separator',
            margin: 'md'
          },
          {
            type: 'box',
            layout: 'vertical',
            contents: [
              createInfoRow('📍 สรุป', classification.summary || '-'),
              createInfoRow('🏢 หน่วยงาน', classification.department || '-'),
              createInfoRow('⏱️ เวลาตอบสนอง', classification.estimated_response || '-'),
              createInfoRow('🤖 AI Action', classification.ai_action || '-')
            ],
            margin: 'md',
            spacing: 'sm'
          }
        ],
        paddingAll: '15px'
      },
      footer: {
        type: 'box',
        layout: 'vertical',
        contents: [
          {
            type: 'box',
            layout: 'horizontal',
            contents: [
              {
                type: 'text',
                text: `🔖 ${classification.ref_id}`,
                size: 'xs',
                color: '#64748b',
                flex: 1
              },
              {
                type: 'text',
                text: thaiDateTime,
                size: 'xs',
                color: '#64748b',
                align: 'end',
                flex: 1
              }
            ]
          },
          {
            type: 'text',
            text: 'Processed by AI',
            size: 'xxs',
            color: '#94a3b8',
            align: 'center',
            margin: 'sm'
          }
        ],
        paddingAll: '10px'
      }
    }
  };
}

// Helper to create info row in Flex Message
function createInfoRow(label, value) {
  return {
    type: 'box',
    layout: 'horizontal',
    contents: [
      {
        type: 'text',
        text: label,
        size: 'sm',
        color: '#64748b',
        flex: 2
      },
      {
        type: 'text',
        text: value,
        size: 'sm',
        color: '#1e293b',
        wrap: true,
        flex: 3
      }
    ],
    margin: 'xs'
  };
}

// JSON middleware for API endpoints (after Line webhook)
app.use(express.json());

// API: Get recent incidents
app.get('/api/incidents', (req, res) => {
  const limit = parseInt(req.query.limit) || 50;
  const incidents = getRecentIncidents(limit);
  const stats = getStats();

  res.json({
    success: true,
    count: incidents.length,
    incidents,
    stats
  });
});

// API: Get stats only
app.get('/api/stats', (req, res) => {
  const stats = getStats();
  res.json({ success: true, stats });
});

// API: Simulate incident (for dashboard testing)
app.post('/api/simulate', async (req, res) => {
  const { message } = req.body;

  if (!message || message.trim().length === 0) {
    return res.status(400).json({ error: 'Message is required' });
  }

  try {
    console.log(`\n🧪 SIMULATION: "${message}"`);

    // Classify
    const classification = await classifyReport(message, 'simulation');

    // Notify if needed
    await notifyIfNeeded(classification);

    // Log
    await logIncident(classification);

    res.json({
      success: true,
      classification,
      message: 'Simulation processed'
    });

  } catch (error) {
    console.error('❌ Simulation error:', error);
    res.status(500).json({ error: error.message });
  }
});

// API: Health check
app.get('/api/health', (req, res) => {
  const stats = getStats();
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    incidents: stats.total,
    timestamp: new Date().toISOString()
  });
});

// Start server if not running on Vercel (or export for Vercel)
if (process.env.VERCEL !== '1') {
  app.listen(PORT, () => {
    console.log('\n═══════════════════════════════════════════════');
    console.log('🏙️  SMART & SAFE CITY — Live Demo System');
    console.log('═══════════════════════════════════════════════');
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 Dashboard: http://localhost:${PORT}`);
    console.log(`🔗 Webhook: http://localhost:${PORT}/webhook`);
    console.log(`🧪 Simulation API: http://localhost:${PORT}/api/simulate`);
    console.log('═══════════════════════════════════════════════\n');

    // Check configuration
    if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === 'sk-ant-xxxxx') {
      console.log('⚠️  WARNING: ANTHROPIC_API_KEY not configured');
    } else {
      console.log('✅ Claude AI configured');
    }

    if (!process.env.LINE_CHANNEL_SECRET || process.env.LINE_CHANNEL_SECRET === 'xxxxx') {
      console.log('⚠️  WARNING: Line Bot not configured (simulation mode only)');
    } else {
      console.log('✅ Line Bot configured');
    }

    console.log('\n💡 TIP: Use the dashboard Simulation Panel to test without Line\n');
  });
}

// Export for Vercel serverless deployment
module.exports = app;

