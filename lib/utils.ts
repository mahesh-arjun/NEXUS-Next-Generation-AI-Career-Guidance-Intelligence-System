/**
 * @fileoverview Tailwind CSS class-merging utility for NEXUS OS components.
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
