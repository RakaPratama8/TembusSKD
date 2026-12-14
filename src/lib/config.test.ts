import { describe, expect, it } from 'vitest';
import { urlLapor } from './config';

describe('urlLapor', () => {
  it('mengisi soalId yang sudah di-encode ke templat', () => {
    expect(urlLapor('deret-angka:42', 'https://forms.example/f?entry.1={soalId}')).toBe(
      'https://forms.example/f?entry.1=deret-angka%3A42',
    );
  });

  it('null jika templat kosong', () => {
    expect(urlLapor('silogisme-001', '')).toBeNull();
  });
});
