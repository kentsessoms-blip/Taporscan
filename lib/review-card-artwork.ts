// Position the QR in the white square of the 53.98 × 85.60 mm card.
// Paths contain numeric coordinates only. No user data is inserted as markup.
export function fillReviewCard(template: string, modules: { size: number; data: ArrayLike<number> }) {
  const marker = "<!-- CARD_QR -->";
  const size = modules.size;
  if (template.split(marker).length !== 2 || !Number.isInteger(size) ||
    size < 21 || size > 177 || modules.data.length !== size * size) throw new Error("Invalid card artwork.");
  let path = "";
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size;) {
      if (!modules.data[row * size + col]) { col++; continue; }
      const start = col;
      while (col < size && modules.data[row * size + col]) col++;
      const width = col - start;
      path += "M" + (start + 4) + " " + (row + 4) + "h" + width + "v1h-" + width + "z";
    }
  }
  if (!path) throw new Error("Missing QR modules.");
  // Four modules of quiet zone on every side, inside the rounded white inset.
  const scale = 81 / (size + 8);
  return template.replace(marker,
    '<path fill="#050e25" transform="translate(35.52 71.20) scale(' + scale + ')" d="' + path + '"/>');
}
