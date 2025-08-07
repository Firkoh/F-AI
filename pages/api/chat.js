import { OpenAI } from "openai";

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).end();
  }

  const { prompt } = req.body;
  const baseUrl = process.env.HUGGING_FACE_BASE_URL;
  const API_TOKEN = process.env.HUGGING_FACE_API_TOKEN;

  if (!API_TOKEN) {
    return res.status(500).json({ error: 'Hugging Face API Token not set in .env.local file' });
  }

  try {
    const client = new OpenAI({
      baseURL: baseUrl,
      apiKey: API_TOKEN,
    });

    const stream = await client.chat.completions.create({
      model: "openai/gpt-oss-120b:novita",
      messages: [
        {
          role: "user",
          content: prompt
        },
      ],
      stream: true,
    });

    // Menyiapkan header untuk streaming
    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Transfer-Encoding', 'chunked');

    // Meneruskan setiap chunk dari stream ke klien
    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || "";
      res.write(content);
    }

    res.end();
  } catch (error) {
    console.error('API Error:', error);
    res.status(500).json({ error: 'Failed to stream response from AI model.' });
  }
}
