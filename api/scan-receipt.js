export const config = {
  api: { bodyParser: { sizeLimit: '10mb' } },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { imageBase64, mimeType } = req.body ?? {};
  if (!imageBase64 || !mimeType) {
    return res.status(400).json({ error: 'Missing imageBase64 or mimeType' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY is not configured' });
  }

  const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: { type: 'base64', media_type: mimeType, data: imageBase64 },
            },
            {
              type: 'text',
              text: `Extract the bill information from this receipt as JSON. Return ONLY a valid JSON object (no markdown, no code fences) with this exact structure:
{"items":[{"name":"string","price":number,"count":number}],"tax":number,"tip":number}

Rules:
- Each item is a distinct product/food/drink line item on the receipt
- price is the unit price; if the receipt shows a line total for multiple of the same item, divide by count
- count is the quantity ordered (default 1 if not shown)
- tax is the sum of all tax lines (0 if none shown)
- tip is the gratuity amount if already printed on the receipt (0 if not shown)
- Exclude subtotals, grand totals, service fees, and discounts from the items array`,
            },
          ],
        },
      ],
    }),
  });

  if (!anthropicRes.ok) {
    const err = await anthropicRes.json().catch(() => ({}));
    return res.status(anthropicRes.status).json({ error: err.error?.message || 'Anthropic API error' });
  }

  const data = await anthropicRes.json();
  let text = data.content[0].text.trim();
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

  try {
    return res.status(200).json(JSON.parse(text));
  } catch {
    return res.status(500).json({ error: 'Could not parse receipt data from response' });
  }
}
