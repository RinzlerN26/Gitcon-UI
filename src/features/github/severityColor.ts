export const severityColor = (severity: string | null) => {
  switch (severity) {
    case "LOW":
      return "green";
    case "MEDIUM":
      return "yellow";
    case "UNKNOWN":
      return "orange";
    case null:
      return "gray";
    default:
      return "red";
  }
};
