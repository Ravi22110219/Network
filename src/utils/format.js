export const formatCompactNumber = (value) =>
  new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

export const formatCurrency = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

export const formatDecimal = (value, digits = 3) =>
  Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  });

export const titleCase = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/\b\w/g, (match) => match.toUpperCase());

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export const getPercent = (value) =>
  `${Number(value || 0).toLocaleString("en-US", {
    style: "percent",
    maximumFractionDigits: 1,
  })}`;
