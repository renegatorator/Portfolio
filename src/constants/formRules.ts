const REJECTED_ADDRESS_CHAR = /[\s\u0000-\u001f\u007f\u2028\u2029<>,;:]/;

export const isSingleContactEmail = (email: string): boolean => {
  if (REJECTED_ADDRESS_CHAR.test(email)) {
    return false;
  }

  const at = email.indexOf('@');
  if (at <= 0 || email.lastIndexOf('@') !== at || at === email.length - 1) {
    return false;
  }

  const labels = email.slice(at + 1).split('.');
  return labels.length >= 2 && labels.every((label) => label.length > 0);
};
