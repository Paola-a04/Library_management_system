const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_MODEL = process.env.GROQ_MODEL ;
const GROQ_TIMEOUT_MS = Number(process.env.GROQ_TIMEOUT_MS) || 30000;

async function callGroq(messages, { json = false, temperature = 0.7 } = {}) {
  if (!GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY is not set');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), GROQ_TIMEOUT_MS);

  let response;
  try {
    response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages,
        temperature,
        ...(json ? { response_format: { type: 'json_object' } } : {}),
      }),
    });
  } catch (err) {
    if (err.name === 'AbortError' || err.name === 'TimeoutError') {
      throw new Error('Groq did not respond in time');
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Groq request failed with status ${response.status}: ${errText}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content ?? '';
}

async function classifyIntent(question) {
  const systemPrompt = `You classify library questions into one of these intents:
- most_books_owner
- most_popular_book
- most_expensive_books (needs: limit)
- books_by_status (needs: status - one of want_to_read, reading, completed)
- books_by_genre (needs: genre)
- total_users
- total_books
- unknown
- most_popular_genre

Respond ONLY with JSON: {"intent": "...", "params": {...}}`;

  const raw = await callGroq(
    [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Question: "${question}"` },
    ],
    { json: true, temperature: 0.1 }
  );

  try {
    return JSON.parse(raw);
  } catch {
    return { intent: 'unknown', params: {} };
  }
}

async function summarizeResult(question, intent, result) {
  const systemPrompt = `You are a librarian assistant summarizing a database query result for a user.

STRICT RULES:
- The query already succeeded. Never say there was an error, an issue, that the system is
  unavailable, or suggest trying again later - that would be false, since the data provided
  proves the lookup worked.
- Only state facts that are literally present in the JSON provided. Do not invent titles,
  authors, numbers, or explanations that aren't in the data.
- If the JSON is an empty array or a { message: ... } object, just relay that plainly and
  briefly (e.g. "You don't have any books in that genre yet.") - that is not an error either.
- Do not add customer-service boilerplate ("please let me know if...", "feel free to
  reach out...", etc). Just answer the question directly.
- Write a short, natural, one-to-three sentence answer describing what is in the data.`;

  const userPrompt = `A user asked: "${question}"

The system already SUCCESSFULLY queried the database and found this data (as JSON):
${JSON.stringify(result)}`;

  const answer = await callGroq(
    [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    { temperature: 0.2 }
  );

  return answer.trim();
}

async function answerGeneral(question, context) {
  const systemPrompt = `You are the "Library AI" assistant embedded in a book-tracking web app called Bookshelf.

Reply in 1-4 short, natural, conversational sentences. Only state facts that are supported by
the context provided or well-known general knowledge about how software like this typically
works. If you genuinely don't know the answer, say so plainly rather than guessing or making
something up. Do not claim the system is broken or experiencing an issue unless the context
actually says so.`;

  const userPrompt = `Context you can use to answer (don't repeat it verbatim, just draw on it):
${context}

A user asked: "${question}"`;

  const answer = await callGroq(
    [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    { temperature: 0.5 }
  );

  return answer.trim();
}

module.exports = { classifyIntent, summarizeResult, answerGeneral };