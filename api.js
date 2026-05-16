// Simple API server for Claude Vision integration
// Run this with: node api.js

import Anthropic from '@anthropic-ai/sdk';
import http from 'http';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

const server = http.createServer(async (req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  if (req.method === 'POST' && req.url === '/api/identify-tree') {
    let body = '';
    
    req.on('data', chunk => {
      body += chunk.toString();
    });

    req.on('end', async () => {
      try {
        const { image, mediaType } = JSON.parse(body);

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

        // Parse Claude's response
        const responseText = message.content[0].text;
        const treeData = JSON.parse(responseText);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(treeData));
      } catch (error) {
        console.error('Error:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Failed to identify tree' }));
      }
    });
  } else {
    res.writeHead(404);
    res.end('Not found');
  }
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Tree Pokédex API running on http://localhost:${PORT}`);
});
