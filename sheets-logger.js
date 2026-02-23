const { google } = require('googleapis');

// In-memory storage (always active)
const incidents = [];

// Google Sheets configuration
let sheetsEnabled = false;
let sheets = null;
let auth = null;

// Initialize Google Sheets (optional)
function initializeSheets() {
  const sheetId = process.env.GOOGLE_SHEETS_ID;
  const serviceEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = process.env.GOOGLE_PRIVATE_KEY;

  if (!sheetId || !serviceEmail || !privateKey ||
      sheetId === 'xxxxx' || serviceEmail.includes('xxxxx')) {
    console.log('⚠️ Google Sheets not configured — using in-memory storage only');
    return false;
  }

  try {
    // Handle escaped newlines in private key
    const formattedKey = privateKey.replace(/\\n/g, '\n');

    auth = new google.auth.JWT(
      serviceEmail,
      null,
      formattedKey,
      ['https://www.googleapis.com/auth/spreadsheets']
    );

    sheets = google.sheets({ version: 'v4', auth });
    sheetsEnabled = true;

    console.log('✅ Google Sheets initialized');
    return true;

  } catch (error) {
    console.error('❌ Google Sheets initialization failed:', error.message);
    console.log('⚠️ Falling back to in-memory storage');
    return false;
  }
}

// Log incident to both in-memory and Google Sheets
async function logIncident(classification) {
  // Always store in memory
  incidents.push(classification);

  // Try to log to Google Sheets if enabled
  if (sheetsEnabled && sheets) {
    try {
      const row = [
        classification.timestamp,
        classification.ref_id,
        classification.domain,
        classification.severity,
        classification.summary,
        classification.department,
        classification.ai_action,
        classification.estimated_response,
        classification.original_message,
        classification.processed_by,
        classification.status
      ];

      await sheets.spreadsheets.values.append({
        spreadsheetId: process.env.GOOGLE_SHEETS_ID,
        range: 'Incidents!A:K',
        valueInputOption: 'RAW',
        resource: {
          values: [row]
        }
      });

      console.log(`📊 Logged to Google Sheets: ${classification.ref_id}`);

    } catch (error) {
      console.error('❌ Google Sheets append failed:', error.message);
      // Continue — data is still in memory
    }
  }

  console.log(`💾 Logged to memory: ${classification.ref_id} (total: ${incidents.length})`);
  return classification;
}

// Get recent incidents (from memory)
function getRecentIncidents(limit = 50) {
  return incidents
    .slice(-limit)
    .reverse(); // Newest first
}

// Get all incidents
function getAllIncidents() {
  return [...incidents].reverse(); // Return copy, newest first
}

// Get statistics
function getStats() {
  const total = incidents.length;
  const high = incidents.filter(i => i.severity === 'high').length;
  const medium = incidents.filter(i => i.severity === 'medium').length;
  const low = incidents.filter(i => i.severity === 'low').length;

  // Count by domain
  const byDomain = {};
  incidents.forEach(i => {
    byDomain[i.domain] = (byDomain[i.domain] || 0) + 1;
  });

  // Last 24 hours
  const now = Date.now();
  const last24h = incidents.filter(i => {
    const incidentTime = new Date(i.timestamp).getTime();
    return (now - incidentTime) < 24 * 60 * 60 * 1000;
  }).length;

  return {
    total,
    high,
    medium,
    low,
    byDomain,
    last24h,
    alerts: high + medium // High + medium trigger alerts
  };
}

// Clear all incidents (for testing)
function clearIncidents() {
  incidents.length = 0;
  console.log('🗑️ All incidents cleared');
}

module.exports = {
  initializeSheets,
  logIncident,
  getRecentIncidents,
  getAllIncidents,
  getStats,
  clearIncidents
};
