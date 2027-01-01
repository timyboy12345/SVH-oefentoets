const NS = 'http://www.w3.org/2000/svg';
// Small offsets so the marks look drawn by hand.
const WOBBLE = [0.6, -0.8, 1.1, -0.3, 0.9, -1.2, 0.2];

// Draws `total` tally marks in groups of five; the first `count` are filled in.
export function tally(count, total) {
  const svg = document.createElementNS(NS, 'svg');
  const perRow = 4;
  const rows = Math.ceil(total / 5 / perRow);
  svg.setAttribute('viewBox', `0 0 ${perRow * 32} ${rows * 30}`);
  svg.setAttribute('class', 'coaster-tally');
  svg.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < total; i++) {
    const group = Math.floor(i / 5);
    const x = (group % perRow) * 32 + 5;
    const y = Math.floor(group / perRow) * 30 + 4;
    const w = WOBBLE[i % WOBBLE.length];
    const mark = i % 5;
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', mark < 4
      ? `M${x + 2 + mark * 5.5 + w} ${y + w} l${-w} ${21 - w}`
      : `M${x - 2} ${y + 17 + w} L${x + 23} ${y + 4 - w}`);
    if (i >= count) path.setAttribute('class', 'is-open');
    svg.append(path);
  }
  return svg;
}
