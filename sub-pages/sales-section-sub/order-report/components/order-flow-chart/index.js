const sourceColors = ['#2563eb', '#059669', '#6475bd', '#ca8552', '#458dc3', '#af6594', '#768643', '#788998'];
const salesColors = ['#7c64c3', '#318ca0', '#9881bd', '#c18b4f', '#ca7586', '#3896a0', '#7680b2', '#8a9371'];

function placeNodes(nodes, colors, total, scale, height) {
  const gap = 13;
  const drawnHeight = total * scale + (nodes.length - 1) * gap;
  let y = (height - drawnHeight) / 2;
  const placed = nodes.map((node, index) => {
    const size = node.orders * scale;
    const placedNode = { ...node, y, size, offset: y, color: colors[index], labelY: y + size / 2 };
    y += size + gap;
    return placedNode;
  });
  const spacing = Math.min(28, (height - 32) / Math.max(1, placed.length - 1));
  placed.forEach((node, index) => {
    node.labelY = Math.max(node.labelY, index ? placed[index - 1].labelY + spacing : 16);
  });
  for (let index = placed.length - 1; index >= 0; index -= 1) {
    const bottom = index === placed.length - 1 ? height - 16 : placed[index + 1].labelY - spacing;
    placed[index].labelY = Math.min(placed[index].labelY, bottom);
  }
  return placed;
}

function buildLayout(flow, width, height) {
  const total = flow.links.reduce((sum, link) => sum + link.orders, 0);
  const slots = Math.max(flow.sources.length, flow.advisors.length);
  const scale = Math.max(0, height - 38 - (slots - 1) * 13) / total;
  const sources = placeNodes(flow.sources, sourceColors, total, scale, height);
  const advisors = placeNodes(flow.advisors, salesColors, total, scale, height);
  const links = [];
  const byPair = new Map(flow.links.map((link) => [link.id, link]));
  for (const source of sources) {
    for (const advisor of advisors) {
      const link = byPair.get(`${source.id}-${advisor.id}`);
      if (!link) continue;
      const size = link.orders * scale;
      links.push({ ...link, source, advisor, sourceY: source.offset, advisorY: advisor.offset, size });
      source.offset += size;
      advisor.offset += size;
    }
  }
  const labelWidth = Math.min(87, width * .245);
  const start = labelWidth + 7;
  const end = width - start;
  const bend = (end - start) * .44;
  return { width, height, sources, advisors, links, start, end, bend };
}

function curve(ctx, layout, sourceY, advisorY, backwards = false) {
  const { start, end, bend } = layout;
  if (backwards) ctx.bezierCurveTo(end - bend, advisorY, start + bend, sourceY, start, sourceY);
  else ctx.bezierCurveTo(start + bend, sourceY, end - bend, advisorY, end, advisorY);
}

function drawRibbon(ctx, layout, link, muted, selected) {
  const { start, end } = layout;
  const { sourceY, advisorY, size } = link;
  const gradient = ctx.createLinearGradient(start, 0, end, 0);
  gradient.addColorStop(0, link.source.color);
  gradient.addColorStop(1, link.advisor.color);
  ctx.globalAlpha = muted ? .13 : selected ? .86 : .61;
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(start, sourceY);
  curve(ctx, layout, sourceY, advisorY);
  ctx.lineTo(end, advisorY + size);
  curve(ctx, layout, sourceY + size, advisorY + size, true);
  ctx.closePath();
  ctx.fill();
  if (!muted && size > 6) {
    ctx.globalAlpha = selected ? .84 : .42;
    ctx.strokeStyle = '#e5f8ff';
    ctx.lineWidth = .85;
    ctx.setLineDash([3, 22]);
    ctx.beginPath();
    ctx.moveTo(start + 1, sourceY + size / 2);
    curve(ctx, layout, sourceY + size / 2, advisorY + size / 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.globalAlpha = 1;
}

function fitLabel(ctx, label, width) {
  if (ctx.measureText(label).width <= width) return label;
  const chars = Array.from(label);
  while (chars.length && ctx.measureText(`${chars.join('')}…`).width > width) chars.pop();
  return `${chars.join('')}…`;
}

function removeChartImage(filePath) {
  if (filePath) wx.getFileSystemManager().unlink({ filePath, fail() {} });
}

function drawNode(ctx, node, x, left, muted, labelWidth) {
  const nodeCenter = node.y + node.size / 2;
  const marker = Math.max(2, node.size);
  ctx.globalAlpha = muted ? .65 : 1;
  ctx.fillStyle = node.color;
  ctx.fillRect(left ? x - 5 : x, nodeCenter - marker / 2, 5, marker);
  ctx.textAlign = left ? 'right' : 'left';
  ctx.textBaseline = 'middle';
  const labelX = left ? x - 9 : x + 9;
  ctx.font = '600 11px sans-serif';
  ctx.fillStyle = '#1e293b';
  ctx.fillText(fitLabel(ctx, node.label, labelWidth), labelX, node.labelY - 5);
  ctx.font = '10px sans-serif';
  ctx.fillStyle = '#475569';
  ctx.fillText(`${node.orders} 单`, labelX, node.labelY + 6);
  ctx.globalAlpha = 1;
}

function cubic(start, first, second, end, time) {
  const rest = 1 - time;
  return rest ** 3 * start + 3 * rest ** 2 * time * first + 3 * rest * time ** 2 * second + time ** 3 * end;
}

function hitTest(layout, { x, y }) {
  const { start, end, bend, sources, advisors, links } = layout;
  if (x <= start || x >= end) {
    const nodes = x <= start ? sources : advisors;
    return (nodes.find((node) => Math.abs(y - node.labelY) <= 13) ||
      nodes.find((node) => y >= node.y && y <= node.y + node.size))?.id;
  }
  let low = 0;
  let high = 1;
  for (let index = 0; index < 12; index += 1) {
    const mid = (low + high) / 2;
    if (cubic(start, start + bend, end - bend, end, mid) < x) low = mid;
    else high = mid;
  }
  const time = (low + high) / 2;
  let nearest;
  let distance = Infinity;
  for (const link of links) {
    const top = cubic(link.sourceY, link.sourceY, link.advisorY, link.advisorY, time);
    const fromCenter = Math.abs(y - (top + link.size / 2));
    if (fromCenter <= Math.max(4, link.size / 2) && fromCenter < distance) {
      nearest = link.id;
      distance = fromCenter;
    }
  }
  return nearest;
}

Component({
  properties: {
    flow: { type: Object, value: null },
    focusId: { type: String, value: '' },
  },
  data: { unavailable: false, chartImage: '' },
  observers: {
    'flow, focusId'() { this.draw(); },
  },
  lifetimes: {
    ready() {
      this.createSelectorQuery().select('#flow-surface').fields({ node: true, size: true }, (surface) => {
        if (!surface?.node || !surface.width || !surface.height) {
          this.setData({ unavailable: true });
          return;
        }
        try {
          const { node, width, height } = surface;
          const pixelRatio = Math.min(wx.getWindowInfo().pixelRatio || 1, 3);
          node.width = width * pixelRatio;
          node.height = height * pixelRatio;
          this.canvas = node;
          this.ctx = node.getContext('2d');
          this.ctx.scale(pixelRatio, pixelRatio);
          this.size = { width, height };
          this.draw();
        } catch (error) {
          this.ctx = null;
          this.setData({ unavailable: true });
        }
      }).exec();
    },
    detached() {
      this.canvas = null;
      this.ctx = null;
      this.layout = null;
      removeChartImage(this.data.chartImage);
    },
  },
  methods: {
    draw() {
      const ctx = this.ctx;
      const { flow, focusId } = this.data;
      if (!ctx || !this.size) return;
      const { width, height } = this.size;
      ctx.clearRect(0, 0, width, height);
      if (!flow?.links?.length) return;
      const layout = buildLayout(flow, width, height);
      this.layout = layout;
      const isFocused = (link) => [link.id, link.from, link.to].includes(focusId);
      const order = [...layout.links].sort((a, b) => Number(isFocused(a)) - Number(isFocused(b)) || b.size - a.size);
      order.forEach((link) => drawRibbon(ctx, layout, link, Boolean(focusId && !isFocused(link)), isFocused(link)));
      const activeLink = layout.links.find((link) => link.id === focusId);
      for (const node of layout.sources) {
        const muted = focusId && focusId !== node.id && activeLink?.from !== node.id && !layout.links.some((link) => link.from === node.id && link.to === focusId);
        drawNode(ctx, node, layout.start, true, muted, layout.start - 12);
      }
      for (const node of layout.advisors) {
        const muted = focusId && focusId !== node.id && activeLink?.to !== node.id && !layout.links.some((link) => link.to === node.id && link.from === focusId);
        drawNode(ctx, node, layout.end, false, muted, layout.start - 12);
      }
      const canvas = this.canvas;
      const revision = this.revision = (this.revision || 0) + 1;
      wx.canvasToTempFilePath({
        canvas,
        fileType: 'png',
        success: ({ tempFilePath }) => {
          if (canvas !== this.canvas || revision !== this.revision) {
            removeChartImage(tempFilePath);
            return;
          }
          const previous = this.data.chartImage;
          this.setData({ chartImage: tempFilePath }, () => removeChartImage(previous));
        },
        fail: () => {
          if (canvas === this.canvas && revision === this.revision && !this.data.chartImage) this.setData({ unavailable: true });
        },
      });
    },
    onTouchStart(event) {
      this.startTouch = event.touches?.[0];
    },
    onTouchEnd(event) {
      const first = this.startTouch;
      const last = event.changedTouches?.[0];
      this.startTouch = null;
      if (!this.layout || !first || !last || Math.hypot(first.clientX - last.clientX, first.clientY - last.clientY) > 9) return;
      this.createSelectorQuery().select('#flow-plot').boundingClientRect((rect) => {
        if (!rect || !this.layout) return;
        const x = last.clientX - rect.left;
        const y = last.clientY - rect.top;
        const id = hitTest(this.layout, { x, y });
        if (id) this.triggerEvent('pick', { id });
      }).exec();
    },
    onFallbackTap(event) {
      this.triggerEvent('pick', { id: event.currentTarget.dataset.id });
    },
  },
});
