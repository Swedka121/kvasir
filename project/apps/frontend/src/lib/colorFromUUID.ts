export function uuidToFiveShades(uuid: string, saturation = 70) {
  const clean = uuid.replace(/-/g, '');
  let hash = 0;

  for (let i = 0; i < clean.length; i++) {
    hash = clean.charCodeAt(i) + ((hash << 5) - hash);
  }

  const hue = Math.abs(hash) % 360;

  // Lightness stops from dark (25%) to light (85%)
  const lightnessStops = [25, 30, 40, 50, 85];

  return lightnessStops.map(
    (lightness) => `hsl(${hue}, ${saturation}%, ${lightness}%)`,
  );
}
