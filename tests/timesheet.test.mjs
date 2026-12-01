import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateWorkedMinutes, standardHours } from '../timesheet.js';

test('calculates worked time excluding the interval between shifts', () => {
  assert.equal(calculateWorkedMinutes(['09:53', '12:00', '13:03', '19:17']), 8 * 60 + 21);
  assert.equal(calculateWorkedMinutes(standardHours), 8 * 60);
  assert.equal(calculateWorkedMinutes(['09:00', '12:00', '14:00', '18:00']), 7 * 60);
  assert.equal(calculateWorkedMinutes([' 09:00 ', '12:00', '13:00', '18:00 ']), 8 * 60);
});

test('allows equal punches and zero worked time', () => {
  assert.equal(calculateWorkedMinutes(['09:00', '12:00', '12:00', '18:00']), 9 * 60);
  assert.equal(calculateWorkedMinutes(['09:00', '09:00', '13:00', '13:00']), 0);
  assert.equal(calculateWorkedMinutes(['00:00', '00:00', '00:00', '00:00']), 0);
});

test('does not calculate incomplete, invalid or special-day punches', () => {
  for (const punches of [
    [], ['09:00', '12:00'], ['09:00', '12:00', '13:00', '18:00', '19:00'],
    ['', '', '', ''], ['09:00', '12:00', '13:00', ''],
    ['9:00', '12:00', '13:00', '18:00'], ['24:00', '12:00', '13:00', '18:00'],
    ['09:60', '12:00', '13:00', '18:00'], ['P.F', '', '', ''], ['FERIADO', '', '', ''],
    undefined, null, ['09:00', null, '13:00', '18:00']
  ]) assert.equal(calculateWorkedMinutes(punches), null);
});

test('does not calculate reversed, overlapping or overnight shifts', () => {
  for (const punches of [
    ['12:00', '09:00', '13:00', '18:00'],
    ['09:00', '14:00', '13:00', '18:00'],
    ['09:00', '12:00', '18:00', '13:00'],
    ['22:00', '23:00', '00:00', '06:00']
  ]) assert.equal(calculateWorkedMinutes(punches), null);
});
