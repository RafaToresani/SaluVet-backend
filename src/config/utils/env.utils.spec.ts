import { splitOrigins } from './env.utils';

describe('splitOrigins', () => {
  it('splits a comma-separated list and trims each origin', () => {
    expect(splitOrigins(' http://a.com , https://b.com ')).toEqual([
      'http://a.com',
      'https://b.com',
    ]);
  });

  it('ignores empty entries', () => {
    expect(splitOrigins('http://a.com,,')).toEqual(['http://a.com']);
  });

  it('returns an empty list when the value is missing or blank', () => {
    expect(splitOrigins(undefined)).toEqual([]);
    expect(splitOrigins('  ')).toEqual([]);
  });
});
