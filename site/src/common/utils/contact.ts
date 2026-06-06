/**
 * Utility to initiate a phone call by opening the device's dialer
 */
export const makePhoneCall = (phoneNumber: string): void => {
  if (!phoneNumber) return;
  
  // Remove all non-numeric characters except the leading '+'
  const cleanNumber = phoneNumber.replace(/(?!^\+)\D/g, '');
  window.location.href = `tel:${cleanNumber}`;
};

/**
 * Utility to initiate an email draft
 */
export const sendEmail = (email: string): void => {
  if (!email) return;
  window.location.href = `mailto:${email}`;
};
