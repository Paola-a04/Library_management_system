process.env.GROQ_API_KEY = 'test-key';
process.env.GROQ_MODEL = 'test-model';
process.env.GROQ_TIMEOUT_MS = '3000';

const { classifyIntent, summarizeResult, answerGeneral } = require('../services/AiService');

function mockGroqResponse(content) {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ choices: [{ message: { content } }] }),
  });
}

describe('AiService (Groq-backed)', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  test('classifyIntent parses a valid JSON response from Groq', async () => {
    mockGroqResponse(JSON.stringify({ intent: 'total_books', params: {} }));

    const result = await classifyIntent('how many books are there');
    expect(result).toEqual({ intent: 'total_books', params: {} });
  });

  test('classifyIntent falls back to unknown when Groq returns malformed JSON', async () => {
    mockGroqResponse('not valid json');

    const result = await classifyIntent('gibberish question');
    expect(result).toEqual({ intent: 'unknown', params: {} });
  });

  test('summarizeResult throws a clear error when Groq returns a non-OK status', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 500,
      text: async () => 'Internal Server Error',
    });

    await expect(summarizeResult('q', 'total_books', [{ 'Total books': 3 }])).rejects.toThrow('status 500');
  });

  test('answerGeneral sends the provided context - including any woven-in history - to Groq', async () => {
    let capturedBody;
    global.fetch = jest.fn().mockImplementation((url, opts) => {
      capturedBody = JSON.parse(opts.body);
      return Promise.resolve({
        ok: true,
        json: async () => ({ choices: [{ message: { content: 'Here is a contextual answer.' } }] }),
      });
    });
    const context = [
      'App context here',
      'Conversation so far:',
      'User: What is the top genre?',
      'Assistant: Fantasy is the top genre.',
    ].join('\n');

    const answer = await answerGeneral('what about that?', context);

    expect(answer).toBe('Here is a contextual answer.');
    const userMessage = capturedBody.messages.find((m) => m.role === 'user');
    expect(userMessage.content).toContain('Fantasy is the top genre.');
  });

  test('a request that never resolves is aborted by the timeout, not left hanging', async () => {
    global.fetch = jest.fn().mockImplementation((url, opts) => {
      return new Promise((_, reject) => {
        opts.signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'TimeoutError')));
      });
    });

    await expect(
      classifyIntent('this will hang forever')
    ).rejects.toThrow(/did not respond/);
  }, 12000);

  test('throws a clear error when GROQ_API_KEY is not set', async () => {
    const original = process.env.GROQ_API_KEY;
    delete process.env.GROQ_API_KEY;
    jest.resetModules();

    const { classifyIntent: classifyIntentNoKey } = require('../services/AiService');
    await expect(classifyIntentNoKey('anything')).rejects.toThrow('GROQ_API_KEY is not set');

    process.env.GROQ_API_KEY = original;
    jest.resetModules();
  });
});