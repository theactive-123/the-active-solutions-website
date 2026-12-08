/**
 * Short alt text for the site's decorative 3D objects and shapes, from the file name, so every
 * image has a description (e.g. "Red 3D cube illustration").
 */
const SHAPES: [RegExp, string][] = [
  [/logo-3d/, "The Active Solutions 3D logo"],
  [/cube/, "Red 3D cube illustration"],
  [/funnel/, "Red 3D funnel illustration"],
  [/orb/, "Red 3D sphere illustration"],
  [/atom/, "Red 3D atom illustration"],
  [/infinity/, "Red 3D infinity symbol illustration"],
  [/star/, "Red 3D star illustration"],
  [/cloud/, "Cloud illustration"],
  [/asterisk/, "Red asterisk icon"],
];

export function decorativeAlt(src: string) {
  return SHAPES.find(([re]) => re.test(src))?.[1] ?? "Illustration";
}
