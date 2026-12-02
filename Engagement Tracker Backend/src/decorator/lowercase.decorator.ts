import { Transform } from 'class-transformer';

/** Lower-cases a string (used for emails so "A@x.com" and "a@x.com" are the same identity). */
export function Lowercase() {
  return Transform(({ value }) => (typeof value === 'string' ? value.toLowerCase() : value));
}
