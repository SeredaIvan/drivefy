import React from 'react';
import { IApiError } from '../types/api';

/**
 * Extracts error message from API error and formats it as a React node
 * if there are multiple errors, or a string if there's only one.
 */
export const formatApiError = (
  err: unknown,
  fallback = 'Відбулася помилка',
): string | React.ReactNode => {
  const apiError = err as IApiError;
  const message = apiError?.data?.message;

  if (!message) return fallback;

  if (Array.isArray(message)) {
    // If it's an array, we wrap it in a div with vertical spacing or line breaks
    return (
      <div className="flex flex-col gap-0.5">
        {message.map((msg, index) => (
          <div key={index}>{msg}</div>
        ))}
      </div>
    );
  }

  return message;
};
