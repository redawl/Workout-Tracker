export const formatDate = (date: Temporal.PlainDate | Date) => {
  if (date instanceof Date) {
    return date
      .toTemporalInstant()
      .toZonedDateTimeISO(Temporal.Now.timeZoneId())
      .toPlainDate()
      .toString();
  }
  return date.toString();
};

export const formatDateHumanReadable = (date: string) => {
  return Temporal.PlainDate.from(date).toLocaleString([], {
    dateStyle: "long",
  });
};

export const parseDate = (date: string): Date => {
  if (!date) {
    return new Date();
  }
  try {
    return new Date(
      Temporal.PlainDate.from(date).toZonedDateTime(Temporal.Now.timeZoneId())
        .epochMilliseconds,
    );
  } catch {
    return new Date();
  }
};

export const pad = (dateComponent: number) => {
  return dateComponent.toString().length == 1
    ? `0${dateComponent.toString()}`
    : dateComponent.toString();
};
