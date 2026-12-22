import { default as dayjs } from 'dayjs';

export const formatDate = (date: number | string | Date) =>
  dayjs(date).format('DD/MM/YYYY HH:mm');

export interface NumberFormatOptions {
  maxDecimals?: number;
  thousandSeparator?: ',' | '.';
  decimalSeparator?: '.' | ',';
  acceptDotAsDecimal?: boolean;
}

export const DEFAULT_NUMBER_FORMAT_OPTIONS: Required<NumberFormatOptions> = {
  maxDecimals: 2,
  thousandSeparator: '.',
  decimalSeparator: ',',
  acceptDotAsDecimal: false,
};

export const formatNumberDisplay = (
  raw: string | number | undefined | null,
  options?: NumberFormatOptions,
): string => {
  if (raw === undefined || raw === null || raw === '') return '';

  const thousandSeparator =
    options?.thousandSeparator ??
    DEFAULT_NUMBER_FORMAT_OPTIONS.thousandSeparator;
  const decimalSeparator =
    options?.decimalSeparator ?? DEFAULT_NUMBER_FORMAT_OPTIONS.decimalSeparator;

  const str = String(raw).trim();
  if (!str) return '';

  const isNegative = str.startsWith('-');
  const unsigned = isNegative ? str.slice(1) : str;
  const cleaned = unsigned.replace(/,/g, '');
  const dotIndex = cleaned.indexOf('.');
  const intPart = dotIndex === -1 ? cleaned : cleaned.slice(0, dotIndex);
  const decPart = dotIndex === -1 ? '' : cleaned.slice(dotIndex + 1);
  const formattedInt = intPart.replace(
    /\B(?=(\d{3})+(?!\d))/g,
    thousandSeparator,
  );
  const sign = isNegative ? '-' : '';

  return dotIndex === -1
    ? `${sign}${formattedInt}`
    : `${sign}${formattedInt}${decimalSeparator}${decPart}`;
};

export const parseFormattedNumber = (
  rawInput: string,
  options?: NumberFormatOptions & { allowNegative?: boolean },
): string => {
  const maxDecimals =
    options?.maxDecimals ?? DEFAULT_NUMBER_FORMAT_OPTIONS.maxDecimals;
  const thousandSeparator =
    options?.thousandSeparator ??
    DEFAULT_NUMBER_FORMAT_OPTIONS.thousandSeparator;
  const decimalSeparator =
    options?.decimalSeparator ?? DEFAULT_NUMBER_FORMAT_OPTIONS.decimalSeparator;
  const acceptDotAsDecimal = Boolean(options?.acceptDotAsDecimal);
  const allowNegative = Boolean(options?.allowNegative);

  const trimmed = rawInput.trim();
  const isNegative = allowNegative && trimmed.startsWith('-');
  let normalizedInput = rawInput;
  if (
    acceptDotAsDecimal &&
    decimalSeparator === ',' &&
    thousandSeparator === '.' &&
    !rawInput.includes(',')
  ) {
    const dotMatches = rawInput.match(/\./g);
    if (dotMatches && dotMatches.length === 1) {
      normalizedInput = rawInput.replace('.', ',');
    }
  }
  const withoutThousands =
    thousandSeparator === decimalSeparator
      ? normalizedInput
      : normalizedInput.split(thousandSeparator).join('');

  const allowedRegex = decimalSeparator === ',' ? /[^\d,]/g : /[^\d.]/g;
  const cleaned = withoutThousands.replace(allowedRegex, '');
  if (!cleaned) {
    return isNegative ? '-' : '';
  }

  const decIndex = cleaned.indexOf(decimalSeparator);
  const sign = isNegative ? '-' : '';

  if (decIndex === -1) {
    const normalizedInt = cleaned.replace(/^0+(?=\d)/, '');
    return `${sign}${normalizedInt}`;
  }

  const rawInt = cleaned.slice(0, decIndex);
  const normalizedInt = rawInt === '' ? '0' : rawInt.replace(/^0+(?=\d)/, '');
  const rawDec = cleaned
    .slice(decIndex + 1)
    .split(decimalSeparator)
    .join('');

  if (maxDecimals <= 0) {
    return `${sign}${normalizedInt}`;
  }

  return `${sign}${normalizedInt}.${rawDec.slice(0, maxDecimals)}`;
};
