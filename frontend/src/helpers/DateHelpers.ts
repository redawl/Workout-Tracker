export const formatDate = (date: Date) => {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

export const parseDate = (date: string) => {
  if (!date?.length) {
    return new Date(date);
  }
  const parts = date.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  const result = new Date();
  if (parts?.length !== 4) {
    console.error("Invalid date", date);
    return new Date(date);
  }
  result.setFullYear(Number(parts[1]));
  result.setMonth(Number(parts[2]) - 1);
  result.setDate(Number(parts[3]));

  return result;
};

export const pad = (dateComponent: number) => {
  return dateComponent.toString().length == 1
    ? `0${dateComponent.toString()}`
    : dateComponent.toString();
};
