import { QueryFailedError } from 'typeorm';

/** PostgreSQL error codes. */
const codes = { unique: '23505', foreignKey: '23503' };

/** Name of the constraint that a failed query broke, if it broke one of this kind. */
export function violatedConstraint(
  error: unknown,
  kind: keyof typeof codes,
): string | undefined {
  if (!(error instanceof QueryFailedError)) return undefined;
  const { code, constraint } = error.driverError as {
    code?: string;
    constraint?: string;
  };
  return code === codes[kind] ? constraint : undefined;
}
