#!/usr/bin/env node

const http = require('http');
const https = require('https');

const typeWeights = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

const defaultTopCount = 10;
const weightScale = 1000000000000;

const sampleNotifications = [
  {
    ID: '8a7412bd-6065-4d09-8501-a37f11cc848b',
    Type: 'Placement',
    Message: 'Advanced Micro Devices Inc. hiring',
    Timestamp: '2026-04-22 17:49:42',
  },
  {
    ID: '0005513a-142b-4bbc-8678-eefec65e1ede',
    Type: 'Result',
    Message: 'mid-sem',
    Timestamp: '2026-04-22 17:50:54',
  },
  {
    ID: '81589ada-0ad3-4f77-9554-f52fb558e09d',
    Type: 'Event',
    Message: 'farewell',
    Timestamp: '2026-04-22 17:51:06',
  },
  {
    ID: 'b7b4b4c8-3a70-4d48-8e8b-f86b79f84410',
    Type: 'Placement',
    Message: 'Google internship offer',
    Timestamp: '2026-04-22 17:48:10',
  },
  {
    ID: '11f97f70-cad5-4c3d-9f27-05a32d3607e0',
    Type: 'Result',
    Message: 'final exam result released',
    Timestamp: '2026-04-22 17:47:40',
  },
  {
    ID: 'd35c2d22-5312-4cf5-b2f4-7137d1e2522f',
    Type: 'Event',
    Message: 'campus club meetup',
    Timestamp: '2026-04-22 17:46:30',
  },
  {
    ID: '5fc4e596-4272-43c7-8394-58f37c0b9903',
    Type: 'Placement',
    Message: 'Microsoft interview shortlist',
    Timestamp: '2026-04-22 17:45:20',
  },
  {
    ID: '3c6132b8-8d1f-4101-9fd5-e208a4a6f137',
    Type: 'Result',
    Message: 'project review grade posted',
    Timestamp: '2026-04-22 17:44:10',
  },
  {
    ID: '53bc728b-f2ff-4df4-b8b6-1b70bc1b349f',
    Type: 'Event',
    Message: 'sports day registration open',
    Timestamp: '2026-04-22 17:43:00',
  },
  {
    ID: '24b4a0ec-ccad-4fca-bd45-c7942dd35f55',
    Type: 'Placement',
    Message: 'Amazon hiring drive',
    Timestamp: '2026-04-22 17:42:00',
  },
];

function toTimestamp(value) {
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function rankNotification(notification) {
  const typeWeight = typeWeights[notification.Type] || 0;
  return typeWeight * weightScale + toTimestamp(notification.Timestamp);
}

function getPriorityInbox(notifications, count = defaultTopCount) {
  return [...notifications]
    .sort((a, b) => rankNotification(b) - rankNotification(a))
    .slice(0, count);
}

function fetchNotifications(url, apiKey) {
  const client = url.startsWith('https') ? https : http;
  const headers = { Accept: 'application/json' };

  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  return new Promise((resolve, reject) => {
    client.get(url, { headers }, (response) => {
      let body = '';

      response.on('data', (chunk) => { body += chunk; });
      response.on('end', () => {
        if (response.statusCode !== 200) {
          reject(new Error(`API request failed with status ${response.statusCode}`));
          return;
        }

        try {
          const parsed = JSON.parse(body);
          if (!Array.isArray(parsed.notifications)) {
            reject(new Error('API response missing notifications array'));
            return;
          }
          resolve(parsed.notifications);
        } catch (error) {
          reject(new Error(`Failed to parse API response: ${error.message}`));
        }
      });
    }).on('error', reject);
  });
}

function formatInbox(inbox) {
  const lines = ['Top Priority Notifications: ['];

  inbox.forEach((notification, index) => {
    lines.push('  {');
    lines.push(`    ID: "${notification.ID}",`);
    lines.push(`    Type: "${notification.Type}",`);
    lines.push(`    Message: "${notification.Message}",`);
    lines.push(`    Timestamp: "${notification.Timestamp}"`);
    lines.push(index === inbox.length - 1 ? '  }' : '  },');
  });

  lines.push(']');
  return lines.join('\n');
}

function parseCommandLine() {
  const args = process.argv.slice(2);
  const apiKey = args[0] || process.env.API_KEY;
  const url = args[1] || 'http://4.224.186.213/evaluation-service/notifications';

  return { apiKey, url };
}

async function main() {
  const { apiKey, url } = parseCommandLine();
  const topCount = defaultTopCount;
  let notifications;

  if (apiKey) {
    try {
      notifications = await fetchNotifications(url, apiKey);
    } catch (error) {
      console.error('API request failed, using local sample notifications.');
      console.error(error.message);
      notifications = sampleNotifications;
    }
  } else {
    console.warn('No API key provided, using local sample notifications.');
    notifications = sampleNotifications;
  }

  const inbox = getPriorityInbox(notifications, topCount);
  console.log(formatInbox(inbox));
}

main();
