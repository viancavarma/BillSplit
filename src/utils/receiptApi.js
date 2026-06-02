const PROMPT = `Extract the bill information from this receipt as JSON. Return ONLY a valid JSON object (no markdown, no code fences) with this exact structure:
{"items":[{"name":"string","price":number,"count":number}],"tax":number,"tip":number}

Rules:
- Each item is a distinct product/food/drink line item on the receipt
- price is the unit price; if the receipt shows a line total for multiple of the same item, divide by count
- count is the quantity ordered (default 1 if not shown)
- tax is the sum of all tax lines (0 if none shown)
- tip is the gratuity amount if already printed on the receipt (0 if not shown)
- Exclude subtotals, grand totals, service fees, and discounts from the items array`;

function parseResult(text) {
  text = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  return JSON.parse(text);
}

async function scanViaBrowser(imageBase64, mimeType, apiKey) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: mimeType, data: imageBase64 } },
          { type: 'text', text: PROMPT },
        ],
      }],
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `API error ${res.status}`);
  }

  const data = await res.json();
  return parseResult(data.content[0].text);
}

async function scanViaServer(imageBase64, mimeType) {
  const res = await fetch('/api/scan-receipt', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageBase64, mimeType }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Request failed: ${res.status}`);
  }

  return res.json();
}

export async function scanReceipt(imageBase64, mimeType, apiKey = null) {
  if (import.meta.env.DEV) {
    return scanViaBrowser(imageBase64, mimeType, apiKey);
  }
  return scanViaServer(imageBase64, mimeType);
}
