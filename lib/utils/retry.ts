/**
 * Retry utility for handling failed requests with exponential backoff
 */

interface RetryOptions {
  maxRetries?: number;
  initialDelay?: number;
  maxDelay?: number;
  backoffFactor?: number;
  retryable?: (error: any) => boolean;
}

const DEFAULT_OPTIONS: Required<RetryOptions> = {
  maxRetries: 3,
  initialDelay: 1000, // 1 second
  maxDelay: 10000, // 10 seconds
  backoffFactor: 2,
  retryable: (error: any) => {
    // Retry on network errors or 5xx server errors
    if (!error) return false;
    if (error.status >= 500) return true;
    if (error.message?.includes('network') || error.message?.includes('Network')) return true;
    if (error.code === 'NETWORK_ERROR' || error.code === 'TIMEOUT') return true;
    return false;
  },
};

/**
 * Sleep for a given number of milliseconds
 */
const sleep = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

/**
 * Retry a function with exponential backoff
 */
export async function retry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  let lastError: any;
  let delay = opts.initialDelay;

  for (let attempt = 0; attempt <= opts.maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;

      // Don't retry if it's the last attempt or error is not retryable
      if (attempt === opts.maxRetries || !opts.retryable(error)) {
        throw error;
      }

      // Wait before retrying (except on last attempt)
      if (attempt < opts.maxRetries) {
        await sleep(delay);
        delay = Math.min(delay * opts.backoffFactor, opts.maxDelay);
      }
    }
  }

  throw lastError;
}

/**
 * Retry wrapper for Supabase queries
 */
export function withRetry<T>(
  queryFn: () => Promise<{ data: T | null; error: any }>,
  options?: RetryOptions
): Promise<{ data: T | null; error: any }> {
  return retry(async () => {
    const result = await queryFn();
    if (result.error) {
      throw result.error;
    }
    return result;
  }, options).catch((error) => {
    return { data: null, error };
  });
}


