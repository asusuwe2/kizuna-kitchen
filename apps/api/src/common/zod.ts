import { BadRequestException } from '@nestjs/common';
import type { ZodType } from 'zod';

/** Parses input with a shared Zod schema and maps issues to a 422-style Nest error. */
export function parseOrThrow<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new BadRequestException({
      message: 'Data tidak valid',
      issues: result.error.issues.map((issue) => ({ path: issue.path, message: issue.message }))
    });
  }
  return result.data;
}
