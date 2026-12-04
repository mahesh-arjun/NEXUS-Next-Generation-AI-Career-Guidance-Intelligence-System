/**
 * @fileoverview Shared pure and browser utilities for NEXUS OS:
 * Tailwind class merging, ISO date formatting, and client-side file export helpers.
 */

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merges conditional class names and resolves Tailwind CSS utility conflicts.
 *
 * @param inputs - Array or variadic list of class values.
 * @returns Deduplicated and merged className string.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Returns the current UTC calendar date in YYYY-MM-DD ISO format.
 *
 * @param date - Optional Date instance (defaults to now).
 * @returns Date string formatted as YYYY-MM-DD.
 */
export function getCurrentIsoDate(date: Date = new Date()): string {
  return date.toISOString().split('T')[0];
}

/**
 * Encodes plain text content into a UTF-8 data URI suitable for file downloads.
 *
 * @param content - File text payload.
 * @param mimeType - MIME type such as 'text/markdown' or 'text/json'.
 * @returns Encoded RFC 2397 data URI string.
 */
export function buildTextDataUri(content: string, mimeType: string): string {
  return `data:${mimeType};charset=utf-8,${encodeURIComponent(content)}`;
}

/**
 * Triggers a browser download for a generated text file (Markdown or JSON).
 * Safe no-op in non-DOM server environments.
 *
 * @param content - File text payload.
 * @param filename - Suggested download filename.
 * @param mimeType - MIME type for the downloaded file.
 */
export function downloadTextFile(
  content: string,
  filename: string,
  mimeType: string
): void {
  if (typeof document === 'undefined') return;
  const anchor = document.createElement('a');
  anchor.setAttribute('href', buildTextDataUri(content, mimeType));
  anchor.setAttribute('download', filename);
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}
