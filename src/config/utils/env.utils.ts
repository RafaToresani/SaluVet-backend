import { ORIGIN_LIST_SEPARATOR } from '../constants/env.constants';

export function splitOrigins(value: string | undefined): string[] {
  return (value ?? '')
    .split(ORIGIN_LIST_SEPARATOR)
    .map((origin) => origin.trim())
    .filter((origin) => origin !== '');
}
