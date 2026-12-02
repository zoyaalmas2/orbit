export function resizeArcadePixelCanvas(canvas, context, width, height) {
  const resolution = Math.min(window.devicePixelRatio || 1, 2);
  const pixelWidth = Math.max(1, Math.round(width * resolution));
  const pixelHeight = Math.max(1, Math.round(height * resolution));

  canvas.width = pixelWidth;
  canvas.height = pixelHeight;
  context.imageSmoothingEnabled = true;
  context.setTransform(resolution, 0, 0, resolution, 0, 0);
}

export function arcadePixelGlow(blur) {
  return blur / 9;
}
