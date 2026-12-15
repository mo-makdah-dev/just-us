import { expect, it } from 'vitest';
import { onlineOrigin } from '../../scripts/online-origin.js';

it('requires an explicit hosted origin instead of a shared production default', () => {
  expect(() => onlineOrigin('')).toThrow('JUST_US_ONLINE_ORIGIN');
  expect(onlineOrigin('https://preview.example.invalid/')).toBe('https://preview.example.invalid');
  expect(onlineOrigin('https://preview.example.invalid:8443')).toBe('https://preview.example.invalid:8443');
});

it.each([
  'not-a-url', 'http://preview.example.invalid',
  'https://preview.example.invalid/api', 'https://preview.example.invalid/?token=synthetic',
  'https://preview.example.invalid/#fragment', 'https://synthetic@preview.example.invalid',
])('rejects an unsafe hosted origin without echoing its value: %s', value => {
  expect(() => onlineOrigin(value)).toThrow('Set JUST_US_ONLINE_ORIGIN');
});
