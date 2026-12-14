import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidEmail,
  sanitizeText,
  validatePassword,
  isSafeHttpUrl,
  validateProfileInput,
} from '../src/utils/validators.js';

test('email validation accepts normal addresses and rejects malformed values', () => {
  assert.equal(isValidEmail('student@college.edu'), true);
  assert.equal(isValidEmail('student@college'), false);
  assert.equal(isValidEmail(''), false);
});

test('text sanitization trims and enforces maximum length', () => {
  assert.equal(sanitizeText('  CampusConnect  ', 10), 'CampusConn');
  assert.equal(sanitizeText(null), '');
});

test('password validation requires length, letter, and number', () => {
  assert.equal(validatePassword('campus123'), '');
  assert.notEqual(validatePassword('short'), '');
  assert.notEqual(validatePassword('allletters'), '');
});

test('URL validation allows blank values and only HTTP protocols', () => {
  assert.equal(isSafeHttpUrl(''), true);
  assert.equal(isSafeHttpUrl('https://github.com/student'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
});

test('profile validation rejects unsafe social URLs', () => {
  const base = {
    fullName: 'Aarav Sharma',
    gradYear: '',
    linkedinUrl: '',
    githubUrl: 'javascript:alert(1)',
    portfolioUrl: '',
  };
  assert.match(validateProfileInput(base), /GitHub URL/);
});
