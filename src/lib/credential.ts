/** "Bachelor (Hons)" + "X (Honours)" reads "Bachelor of X (Honours)": Honours once. */
export const formatCredential = (level: string, degree: string) => {
  const baseLevel = level.replace(/\s*\(Hons\)$/, "");
  return /\(Honours\)$/.test(degree)
    ? `${baseLevel} of ${degree}`
    : `${level} — ${degree}`;
};
