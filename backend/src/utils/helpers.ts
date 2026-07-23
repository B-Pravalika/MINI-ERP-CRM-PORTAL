export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
};

export const sanitizeString = (input: string): string => {
  return input.trim().replace(/[<>]/g, "");
};
