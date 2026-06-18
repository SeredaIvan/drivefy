import { describe, it, expect, beforeEach } from 'vitest';
import { makePhoneCall, sendEmail } from '@common';

describe('contact utils', () => {
  beforeEach(() => {
    window.location.href = 'http://localhost/';
  });

  describe('makePhoneCall', () => {
    it('does nothing for an empty number', () => {
      makePhoneCall('');
      expect(window.location.href).toBe('http://localhost/');
    });

    it('strips non-digit characters but keeps a leading +', () => {
      makePhoneCall('+38 (050) 123-45-67');
      expect(window.location.href).toBe('tel:+380501234567');
    });

    it('strips a non-leading plus', () => {
      makePhoneCall('050+123');
      expect(window.location.href).toBe('tel:050123');
    });
  });

  describe('sendEmail', () => {
    it('does nothing for an empty email', () => {
      sendEmail('');
      expect(window.location.href).toBe('http://localhost/');
    });

    it('sets a mailto link', () => {
      sendEmail('info@drivefy.test');
      expect(window.location.href).toBe('mailto:info@drivefy.test');
    });
  });
});
