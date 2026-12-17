/**
 * Money utilities: integer paise storage & formatting
 */

export function parseRupeesToPaise(input: string | number): number {
  if (typeof input === 'number') {
    return Math.round(input * 100);
  }
  const clean = input.replace(/,/g, '').trim();
  const num = parseFloat(clean);
  if (isNaN(num)) return 0;
  return Math.round(num * 100);
}

export function formatPaiseToRupees(paise: number): string {
  const rupees = paise / 100;
  return rupees.toFixed(2);
}

export function formatCurrency(paise: number, currencySymbol = '₹', formatType: 'indian' | 'international' = 'indian'): string {
  const absPaise = Math.abs(paise);
  const rupees = absPaise / 100;
  const sign = paise < 0 ? '-' : '';

  if (formatType === 'indian') {
    // Indian formatting: 12,34,567.00
    const [intPart, decPart = '00'] = rupees.toFixed(2).split('.');
    let lastThree = intPart.substring(intPart.length - 3);
    const otherNumbers = intPart.substring(0, intPart.length - 3);
    if (otherNumbers !== '') {
      lastThree = ',' + lastThree;
    }
    const formattedInt = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + lastThree;
    return `${sign}${currencySymbol}${formattedInt}.${decPart}`;
  } else {
    // International formatting: 1,234,567.00
    const [intPart, decPart = '00'] = rupees.toFixed(2).split('.');
    const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return `${sign}${currencySymbol}${formattedInt}.${decPart}`;
  }
}

export function formatShortCurrency(paise: number, currencySymbol = '₹'): string {
  const rupees = paise / 100;
  const abs = Math.abs(rupees);
  const sign = rupees < 0 ? '-' : '';

  if (abs >= 10000000) {
    return `${sign}${currencySymbol}${(abs / 10000000).toFixed(1)} Cr`;
  } else if (abs >= 100000) {
    return `${sign}${currencySymbol}${(abs / 100000).toFixed(1)} L`;
  } else if (abs >= 1000) {
    return `${sign}${currencySymbol}${(abs / 1000).toFixed(1)}k`;
  } else {
    return `${sign}${currencySymbol}${rupees.toFixed(0)}`;
  }
}
