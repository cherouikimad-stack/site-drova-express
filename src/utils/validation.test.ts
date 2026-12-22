import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidAlgerianPhone,
  isValidEmail,
  isValidUrl,
  validateMerchantApplication,
  validateContactSubmission,
} from './validation.ts';

test('validates Algerian mobile phone formats', () => {
  // Local mobile prefixes (05, 06, 07)
  assert.equal(isValidAlgerianPhone('0550123456'), true);
  assert.equal(isValidAlgerianPhone('0661 23 45 67'), true);
  assert.equal(isValidAlgerianPhone('0770-99-88-77'), true);
  assert.equal(isValidAlgerianPhone('+213550123456'), true);
  assert.equal(isValidAlgerianPhone('00213661234567'), true);

  // Fixed line prefixes (021, 023, 031, etc.)
  assert.equal(isValidAlgerianPhone('023123456'), true);
  assert.equal(isValidAlgerianPhone('031889900'), true);

  // Invalid numbers
  assert.equal(isValidAlgerianPhone('12345'), false);
  assert.equal(isValidAlgerianPhone('0123456789'), false);
  assert.equal(isValidAlgerianPhone('not-a-number'), false);
  assert.equal(isValidAlgerianPhone(''), false);
  assert.equal(isValidAlgerianPhone(undefined), false);
});

test('validates email formats', () => {
  assert.equal(isValidEmail('contact@drovaexpress.com'), true);
  assert.equal(isValidEmail('merchant.dz@gmail.com'), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidEmail('test@com'), false);
});

test('validates URL formats', () => {
  assert.equal(isValidUrl('https://facebook.com/drova'), true);
  assert.equal(isValidUrl('http://my-shop.dz'), true);
  assert.equal(isValidUrl(''), true); // Optional empty URLs allowed
  assert.equal(isValidUrl('ftp://invalid'), false);
  assert.equal(isValidUrl('just_text'), false);
});

test('validates full merchant application', () => {
  const validData = {
    storeName: 'El Bahdja Store',
    contactPerson: 'Karim Benali',
    phone: '0555123456',
    whatsapp: '0555123456',
    wilaya: '16 - Alger',
    commune: 'Bab Ezzouar',
    businessType: 'E-commerce',
    productCategory: 'Electronics & Gadgets',
    estimatedDailyParcels: 25,
    privacyAccepted: true,
  };

  const res = validateMerchantApplication(validData);
  assert.equal(res.isValid, true);
  assert.equal(Object.keys(res.errors).length, 0);

  const invalidData = {
    storeName: '',
    phone: '1234',
    privacyAccepted: false,
    estimatedDailyParcels: -5,
  };

  const failRes = validateMerchantApplication(invalidData);
  assert.equal(failRes.isValid, false);
  assert.ok(failRes.errors.storeName);
  assert.ok(failRes.errors.phone);
  assert.ok(failRes.errors.privacyAccepted);
  assert.ok(failRes.errors.estimatedDailyParcels);
});

test('validates contact form submission', () => {
  const validContact = {
    name: 'Ahmed',
    phone: '0660112233',
    email: 'ahmed@test.dz',
    subject: 'Demande de devis',
    message: 'Bonjour, nous souhaitons expédier 50 colis par jour vers Oran et Constantine.',
  };
  const res = validateContactSubmission(validContact);
  assert.equal(res.isValid, true);

  const invalidContact = {
    name: '',
    phone: 'wrong',
    message: 'short',
  };
  const failRes = validateContactSubmission(invalidContact);
  assert.equal(failRes.isValid, false);
});
