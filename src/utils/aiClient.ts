export async function postAiJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const rawText = await response.text();
  let parsed: Record<string, unknown> | null = null;

  if (rawText.trim().length > 0) {
    try {
      parsed = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      parsed = null;
    }
  }

  if (!response.ok) {
    if (parsed && typeof parsed.error === 'string' && parsed.error.trim()) {
      throw new Error(parsed.error);
    }
    if (response.status === 404 || rawText.toLowerCase().includes('page could not be found')) {
      throw new Error(
        'The AI service route is unavailable in this preview context (HTTP 404). All manual editing, uploads, preview mode, and ZIP export still work normally.'
      );
    }
    throw new Error(`AI request failed (HTTP ${response.status}). Please try again or edit manually.`);
  }

  if (!parsed) {
    throw new Error(
      'Received an unexpected non-JSON response from the server. Please reload the page or continue editing manually.'
    );
  }

  return parsed as T;
}
