import Anthropic from '@anthropic-ai/sdk';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { image } = req.body;
    
    const anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: image.split(';')[0].split(':')[1],
                data: image.split(',')[1],
              },
            },
            {
              type: 'text',
              text: 'Identify this tree species. Return JSON with: commonName, scientificName, description (2-3 sentences), characteristics (array of 3-4 key features). Be specific and accurate.',
            },
          ],
        },
      ],
    });

    const text = message.content[0].text;
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const treeData = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(text);

    res.status(200).json(treeData);
  } catch (error) {
    console.error('Error identifying tree:', error);
    res.status(500).json({ error: 'Failed to identify tree' });
  }
}
