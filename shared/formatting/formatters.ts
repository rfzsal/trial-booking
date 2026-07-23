const classDateFormatter = new Intl.DateTimeFormat("en", {
  dateStyle: "full",
  timeStyle: "short",
});

const bookingDateFormatter = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
});

const idrFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function formatClassDate(value: Date) {
  return classDateFormatter.format(value);
}

export function formatBookingDate(value: Date) {
  return bookingDateFormatter.format(value);
}

export function formatIdr(value: number) {
  return idrFormatter.format(value);
}

export function formatEnumLabel(value: string) {
  const normalized = value.toLowerCase().replaceAll("_", " ");
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}
