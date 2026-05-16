// Serverless function for Claude Vision integration
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method === 'POST') {
    try {
      const { image, mediaType } = req.body;

      const message = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 1024,
        messages: [{
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: mediaType,
                data: image
              }
            },
            {
              type: 'text',
              text: `Identify this tree species. Respond ONLY with valid JSON in this exact format:
{
  "commonName": "Common Tree Name",
  "scientificName": "Scientific name in italics",
  "description": "2-3 sentence description about the tree, its habitat, and interesting facts",
  "characteristics": ["characteristic1", "characteristic2", "characteristic3"]
}

Be concise and accurate. The characteristics should be simple tags like "Deciduous", "Native to North America", "Edible fruit", etc.`
            }
          ]
        }],
      });

      const responseText = message.content[0].text;
      const treeData = JSON.parse(responseText);

      res.status(200).json(treeData);
    } catch (error) {
      console.error('Error:', error);
      res.status(500).json({ error: 'Failed to identify tree' });
    }
  } else {
    res.status(404).end('Not found');
  }
}
