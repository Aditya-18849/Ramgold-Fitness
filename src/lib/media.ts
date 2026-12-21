/**
 * Every photograph on the site. To replace one, overwrite the file in
 * /public/images (or change the path here) and update its size and alt text.
 */
export type Photo = { src: string; width: number; height: number; alt: string };

const photo = (file: string, width: number, height: number, alt: string): Photo => ({
  src: `/images/${file}.jpg`, width, height, alt,
});

export const media = {
  statement: photo("statement", 2000, 1333, "Close view of an iron weight plate with gold numerals"),
  strength: photo("strength", 1500, 2125, "A hand gripping a barbell across the shoulders"),
  transformation: photo("transformation", 1500, 2125, "A muscular back lit from the side against black"),
  facility: photo("facility", 2200, 1467, "Treadmills in a dark gym lined with warm light"),
  finale: photo("finale", 1800, 2700, "A shoulder catching amber light in darkness"),
};

export const gallery: (Photo & { title: string; shape: "wide" | "tall" | "standard" })[] = [
  { ...photo("gallery-01", 2200, 1467, "Daylight flooding through the windows of a dark gym floor"), title: "Light", shape: "wide" },
  { ...photo("gallery-05", 2000, 2500, "A line of dumbbells receding into shadow"), title: "Iron", shape: "tall" },
  { ...photo("gallery-03", 2200, 1467, "A squat rack and loaded barbell in a ribbed concrete room"), title: "Space", shape: "standard" },
  { ...photo("gallery-04", 2200, 1467, "A barbell lying across rubber tiles, cut by hard shadows"), title: "Focus", shape: "wide" },
  { ...photo("gallery-02", 2200, 1467, "Benches and dumbbells beneath a dark industrial ceiling"), title: "Work", shape: "standard" },
];
