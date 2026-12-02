const NEBULA_COLORS = [
  [112, 48, 190],
  [70, 57, 178],
  [45, 93, 185],
  [164, 52, 173]
];

function hash(x, y, seed) {
  const value = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return value - Math.floor(value);
}

export function drawPixelNebula(context, width, height, time, seed = 0, motion = 1) {
  const tile = 8;
  const clusters = [
    { x: 0.16, y: 0.24, radiusX: 9, radiusY: 6 },
    { x: 0.82, y: 0.78, radiusX: 11, radiusY: 7 },
    { x: 0.56, y: 0.42, radiusX: 8, radiusY: 5 }
  ];

  context.save();
  clusters.forEach((cluster, index) => {
    const drift = Math.sin(time * 0.00012 * motion + index * 2.2) * 2.5;
    const centerX = width * cluster.x + drift;
    const centerY = height * cluster.y + Math.cos(time * 0.00009 * motion + index) * 2;
    for (let row = -cluster.radiusY; row <= cluster.radiusY; row++) {
      for (let column = -cluster.radiusX; column <= cluster.radiusX; column++) {
        const distance = Math.hypot(column / cluster.radiusX, row / cluster.radiusY);
        const noise = hash(column, row, seed + index * 13);
        if (distance > 0.65 + noise * 0.47) continue;

        const alpha = (1 - distance * 0.68) * (0.055 + noise * 0.18);
        const color = NEBULA_COLORS[Math.floor(noise * NEBULA_COLORS.length)];
        const x = Math.floor((centerX + column * tile) / tile) * tile;
        const y = Math.floor((centerY + row * tile) / tile) * tile;
        context.fillStyle = `rgba(${color[0]},${color[1]},${color[2]},${alpha})`;
        context.fillRect(x, y, tile, tile);
      }
    }
  });
  context.restore();
}

export function drawPixelSprite(context, rows, centerX, centerY, pixelSize, colors) {
  const columns = Math.max(...rows.map(row => row.length));
  const left = centerX - columns * pixelSize / 2;
  const top = centerY - rows.length * pixelSize / 2;

  rows.forEach((row, rowIndex) => {
    Array.from(row).forEach((pixel, columnIndex) => {
      const color = colors[pixel];
      if (!color) return;
      context.fillStyle = color;
      context.fillRect(
        Math.round(left + columnIndex * pixelSize),
        Math.round(top + rowIndex * pixelSize),
        Math.ceil(pixelSize),
        Math.ceil(pixelSize)
      );
    });
  });
}

export function drawPixelRock(context, x, y, radius, rotation, seed) {
  const cells = 14;
  const cellSize = radius * 2 / cells;
  const colors = Math.floor(seed * 100) % 2 === 0
    ? ['#343746', '#595a6a', '#81808c', '#b2a7a5', '#d2c2b5']
    : ['#353a48', '#575c6c', '#777b89', '#a7a5ac', '#c8c0bd'];

  context.save();
  context.translate(x, y);
  context.rotate(rotation);
  for (let row = 0; row < cells; row++) {
    for (let column = 0; column < cells; column++) {
      const nx = (column + 0.5 - cells / 2) / (cells / 2);
      const ny = (row + 0.5 - cells / 2) / (cells / 2);
      const noise = hash(column, row, seed);
      const edge = Math.abs(nx) * 0.78 + Math.abs(ny) * 0.74;
      if (edge > 1.08 + noise * 0.22) continue;

      const craterA = Math.hypot(nx + 0.27, ny - 0.18) < 0.17 && noise < 0.76;
      const craterB = Math.hypot(nx - 0.28, ny + 0.31) < 0.12 && noise < 0.69;
      const highlight = column < cells * 0.42 && row < cells * 0.42;
      const tone = craterA || craterB
        ? 0
        : Math.min(colors.length - 1, 1 + Math.floor(noise * 2.2) + (highlight ? 1 : 0));
      context.fillStyle = colors[tone];
      context.fillRect(
        Math.round(-radius + column * cellSize),
        Math.round(-radius + row * cellSize),
        Math.ceil(cellSize),
        Math.ceil(cellSize)
      );
    }
  }
  context.restore();
}
