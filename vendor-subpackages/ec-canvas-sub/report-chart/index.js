const echarts = require('../ec-canvas/echarts');

Component({
  properties: {
    option: Object,
    canvasId: { type: String, value: 'overviewPlot' },
    height: { type: String, value: '390rpx' },
  },
  data: { ec: { lazyLoad: true } },
  observers: {
    option(option) {
      if (this.chart && option) this.chart.setOption(option, true);
    },
  },
  lifetimes: {
    ready() {
      this.attachedToPage = true;
      this.selectComponent('#plot').init((canvas, width, height, devicePixelRatio) => {
        if (!this.attachedToPage) return;
        const chart = echarts.init(canvas, null, { width, height, devicePixelRatio });
        canvas.setChart(chart);
        this.chart = chart;
        chart.on('click', ({ data }) => {
          if (data && data.scope) this.triggerEvent('drill', data.scope);
        });
        if (this.data.option) chart.setOption(this.data.option);
        return chart;
      });
    },
    detached() {
      this.attachedToPage = false;
      if (this.chart) this.chart.dispose();
      this.chart = null;
    },
  },
});
