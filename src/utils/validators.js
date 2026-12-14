export function isValidEmail(email) {
  if (!email || typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function sanitizeText(value, maxLength = 500) {
  if (!value || typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

export function validatePassword(password) {
  if (!password || typeof password !== 'string') {
    return 'Password is required.';
  }
  if (password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must include at least one letter and one number.';
  }
  return '';
}

export function validateGradYear(year) {
  if (year === '' || year === null || year === undefined) return '';
  const num = Number(year);
  const currentYear = new Date().getFullYear();
  if (!Number.isInteger(num) || num < 2015 || num > currentYear + 7) {
    return `Graduation year must be between 2015 and ${currentYear + 7}.`;
  }
  return '';
}

export function isSafeHttpUrl(url) {
  if (!url || !url.trim()) return true;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateProfileInput(profile) {
  const fullName = sanitizeText(profile.fullName, 100);
  if (fullName.length < 2) {
    return 'Full name must be at least 2 characters.';
  }
  const gradErr = validateGradYear(profile.gradYear);
  if (gradErr) return gradErr;

  if (!isSafeHttpUrl(profile.linkedinUrl)) {
    return 'LinkedIn URL must start with http:// or https://';
  }
  if (!isSafeHttpUrl(profile.githubUrl)) {
    return 'GitHub URL must start with http:// or https://';
  }
  if (!isSafeHttpUrl(profile.portfolioUrl)) {
    return 'Portfolio URL must start with http:// or https://';
  }
  return '';
}
