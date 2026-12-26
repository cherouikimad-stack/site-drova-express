export interface ApiJsonResult<T = Record<string, any>> {
  ok: boolean;
  status: number;
  data: T | null;
  isNetworkError: boolean;
  isNonJsonResponse: boolean;
}

const RETRYABLE_STATUSES = new Set([502, 503, 504]);

export async function postJsonWithRetry<T = Record<string, any>>(
  url: string,
  payload: unknown,
  retries = 1,
  retryDelayMs = 1200
): Promise<ApiJsonResult<T>> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const rawText = await response.text();
      let data: T | null = null;
      let isNonJsonResponse = false;

      if (rawText) {
        try {
          data = JSON.parse(rawText) as T;
        } catch {
          isNonJsonResponse = true;
        }
      }

      if (RETRYABLE_STATUSES.has(response.status) && attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
        continue;
      }

      return {
        ok: response.ok && !isNonJsonResponse,
        status: response.status,
        data,
        isNetworkError: false,
        isNonJsonResponse,
      };
    } catch {
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
        continue;
      }
      return {
        ok: false,
        status: 0,
        data: null,
        isNetworkError: true,
        isNonJsonResponse: false,
      };
    }
  }

  return {
    ok: false,
    status: 0,
    data: null,
    isNetworkError: true,
    isNonJsonResponse: false,
  };
}

export function getFormSubmitErrorMessage(
  result: ApiJsonResult,
  language: 'ar' | 'fr' | 'en'
): string {
  const serverMsg = (result.data as { error?: string } | null)?.error;
  if (serverMsg) return serverMsg;

  if (result.status === 429) {
    return language === 'ar'
      ? 'تم إرسال عدة محاولات متتالية. يرجى الانتظار دقيقة ثم إعادة المحاولة.'
      : language === 'en'
        ? 'Too many requests. Please wait a moment and try again.'
        : 'Trop de requêtes. Veuillez patienter un instant avant de réessayer.';
  }

  if (result.status === 404 || result.isNonJsonResponse) {
    return language === 'ar'
      ? 'خدمة استقبال الطلبات غير متاحة حالياً. يرجى إعادة المحاولة بعد قليل أو التواصل معنا عبر الهاتف.'
      : language === 'en'
        ? 'The submission service is temporarily unavailable. Please try again shortly or call us.'
        : 'Le service d’enregistrement des formulaires est temporairement indisponible. Veuillez réessayer dans un instant ou nous appeler.';
  }

  if (result.isNetworkError) {
    return language === 'ar'
      ? 'تعذر الاتصال بالخادم. يرجى التحقق من اتصال الإنترنت وإعادة المحاولة.'
      : language === 'en'
        ? 'Could not reach the server. Please check your internet connection and try again.'
        : 'Impossible de joindre le serveur. Veuillez vérifier votre connexion et réessayer.';
  }

  return language === 'ar'
    ? 'حدث خطأ أثناء إرسال الطلب. يرجى إعادة المحاولة.'
    : language === 'en'
      ? 'An error occurred while sending your request. Please try again.'
      : 'Une erreur est survenue lors de l’envoi. Veuillez réessayer.';
}
