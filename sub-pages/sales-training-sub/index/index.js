const { meta, cards } = require('../cards.js');

const cardsById = new Map(cards.map(card => [card.id, card]));
const searchEntries = cards.map(card => ({
  summary: {
    id: card.id,
    title: card.title,
    quote: card.quote,
    scene: card.scene,
    isSystem: Boolean(card.sys),
    isNew: Boolean(card.isNew || card.newAt)
  },
  // 收录卡片全文，包含场景、编号和仅部分卡片有的字段。
  keywords: Object.values(card).join(' ').toLowerCase()
}));

Page({
  data: {
    scenes: meta.scenes,
    total: cards.length,
    systemTotal: cards.filter(card => card.sys).length,
    keyword: '',
    scene: '',
    systemOnly: false,
    visibleCards: searchEntries.map(entry => entry.summary)
  },

  onLoad(options = {}) {
    const card = cardsById.get(options.id);
    if (card) {
      this.initialCardId = card.id;
      this.updateResults({}, card);
    }
  },

  onReady() {
    if (this.initialCardId) {
      this.scrollToCard(this.initialCardId);
    }
  },

  onSearchInput(event) {
    this.updateResults({ keyword: event.detail.value });
  },

  onClearSearch() {
    this.updateResults({ keyword: '' });
  },

  onSelectScene(event) {
    const { scene = '' } = event.currentTarget.dataset;
    this.updateResults({ scene, systemOnly: false });
  },

  onToggleSystem() {
    this.updateResults({ scene: '', systemOnly: !this.data.systemOnly });
  },

  updateResults(filters, openCard, onRendered) {
    const { keyword, scene, systemOnly } = { ...this.data, ...filters };
    const query = keyword.trim().toLowerCase();
    const visibleCards = searchEntries
      .filter(({ summary, keywords }) => (!scene || summary.scene === scene)
        && (!systemOnly || summary.isSystem)
        && (!query || keywords.includes(query)))
      .map(({ summary }) => openCard && summary.id === openCard.id
        ? { ...summary, detail: openCard }
        : summary);

    this.setData({ keyword, scene, systemOnly, visibleCards }, onRendered);
  },

  onToggleCard(event) {
    const { id } = event.currentTarget.dataset;
    const index = this.data.visibleCards.findIndex(card => card.id === id);
    if (index === -1) return;

    this.setData({
      [`visibleCards[${index}].detail`]: this.data.visibleCards[index].detail ? null : cardsById.get(id)
    });
  },

  onOpenRelated(event) {
    const { id } = event.currentTarget.dataset;
    const card = cardsById.get(id);
    if (!card) return;

    const index = this.data.visibleCards.findIndex(item => item.id === id);
    if (index === -1) {
      this.updateResults({ keyword: '', scene: '', systemOnly: false }, card, () => this.scrollToCard(id));
      return;
    }

    this.setData({ [`visibleCards[${index}].detail`]: card }, () => this.scrollToCard(id));
  },

  scrollToCard(id) {
    wx.pageScrollTo({ selector: `#card-${id}`, duration: 260 });
  }
});
