/**
 * Adds two time strings in HH:MM:SS format
 */
export const addTimeStrings = (time1: string, time2: string): string => {
  const parse = (timeStr: string) => {
    const [h, m, s] = timeStr.split(":").map(Number);
    return (h || 0) * 3600 + (m || 0) * 60 + (s || 0);
  };

  const totalSeconds = parse(time1) + parse(time2);

  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  return `${hrs.toString().padStart(2, "0")}:${mins
    .toString()
    .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
};
