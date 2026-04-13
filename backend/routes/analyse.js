const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');

const router = express.Router();
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

/**
 * Deduplicate a Web Speech API transcript.
 *
 * The browser's SpeechRecognition fires onresult with the FULL result list
 * each time. Even with the event.resultIndex fix on the frontend, recognition
 * restarts (onend → start) can cause the same sentence to appear 2-3× when
 * the engine delivers it as a new final result in the fresh session.
 *
 * This function splits into sentences, then removes any sentence that is an
 * exact duplicate of one within the last 5 sentences (a sliding window keeps
 * genuine repeated phrases the speaker said on purpose).
 */
function deduplicateTranscript(raw) {
  // Split on punctuation boundaries or long pauses (represented by double spaces)
  const sentences = raw
    .split(/(?<=[.!?])\s+|(?<=\s{2,})/)
    .map(s => s.trim())
    .filter(Boolean);

  const seen = [];
  const out = [];

  for (const sentence of sentences) {
    const norm = sentence.toLowerCase().replace(/\s+/g, ' ').trim();
    // Check against the last 6 seen sentences to allow genuine repetition
    const window = seen.slice(-6);
    if (!window.includes(norm)) {
      out.push(sentence);
    }
    seen.push(norm);
  }

  // Fallback: if dedup removed everything meaningful, return cleaned raw
  return out.length > 0 ? out.join(' ') : raw.trim();
}

router.post('/', async (req, res) => {
  const { transcript: rawTranscript, topic, durationSeconds } = req.body;

  if (!rawTranscript || typeof rawTranscript !== 'string') {
    return res.status(400).json({ error: 'transcript is required' });
  }

  const transcript = deduplicateTranscript(rawTranscript);

  const wordCount = transcript.trim().split(/\s+/).filter(Boolean).length;
  if (wordCount < 20) {
    return res.status(422).json({
      error: 'transcript_too_short',
      message: "Try speaking for a bit longer so I can give you better feedback!",
    });
  }

  const prompt = `You are an expert public speaking and communication coach. Analyse the following impromptu speech transcript and provide structured, encouraging, and actionable feedback.

Topic: ${topic || 'Open topic'}
Duration: ${durationSeconds ? Math.round(durationSeconds) + ' seconds' : 'unknown'}
Word count: ${wordCount}

Transcript:
"""
${transcript}
"""

Respond ONLY with a valid JSON object (no markdown, no explanation outside the JSON) in this exact shape:
{
  "overallScore": <integer 0-100>,
  "clarity": { "score": <integer 1-10>, "feedback": "<2-3 sentence feedback>" },
  "structure": { "score": <integer 1-10>, "feedback": "<2-3 sentence feedback>" },
  "confidence": { "score": <integer 1-10>, "feedback": "<2-3 sentence feedback>" },
  "vocabulary": { "score": <integer 1-10>, "feedback": "<2-3 sentence feedback>" },
  "fillerWords": { "count": <integer>, "words": [<array of distinct filler words found>], "feedback": "<1-2 sentence feedback>" },
  "pace": { "wordsPerMinute": <integer>, "feedback": "<1-2 sentence feedback>" },
  "topStrengths": ["<strength 1>", "<strength 2>"],
  "topImprovements": ["<improvement 1>", "<improvement 2>"],
  "encouragement": "<1-2 warm, personal sentences of encouragement>",
  "practiceExercise": "<specific 5-minute exercise to try next time, tailored to their weaknesses>"
}

Be generous but honest. Focus on growth. The pace wordsPerMinute should be calculated from the word count and duration.`;

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    });

    const raw = message.content[0].text.trim();

    // Strip markdown code fences if model added them
    const jsonText = raw.replace(/^```(?:json)?\n?/i, '').replace(/\n?```$/i, '').trim();

    let analysis;
    try {
      analysis = JSON.parse(jsonText);
    } catch (parseErr) {
      console.error('Failed to parse Claude response:', raw);
      return res.status(502).json({
        error: 'parse_error',
        message: 'Could not parse coaching feedback. Please try again.',
      });
    }

    res.json(analysis);
  } catch (err) {
    console.error('Anthropic API error:', err);

    if (err.status === 401) {
      return res.status(502).json({ error: 'api_auth', message: 'API key invalid.' });
    }
    if (err.status === 429) {
      return res.status(429).json({ error: 'rate_limit', message: 'Rate limit reached. Try again in a moment.' });
    }

    res.status(502).json({
      error: 'ai_error',
      message: 'Your coach is temporarily unavailable. Please try again.',
    });
  }
});

module.exports = router;
