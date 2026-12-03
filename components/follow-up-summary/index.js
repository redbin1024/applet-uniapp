const { draftIssueSummary } = require('../../services/customerFollowUpAdvice');

Component({
  properties: {
    content: { type: String, value: '' },
    value: { type: String, value: '' },
    contextKey: { type: String, value: '' },
    aiEnabled: Boolean,
    required: Boolean,
    disabled: Boolean,
  },
  data: { drafting: false, draftError: '', generatedDraft: '' },
  observers: {
    'content, value, contextKey, aiEnabled, disabled'() { this.cancelDraft(); },
    contextKey() {
      if (this.data.generatedDraft) this.setData({ generatedDraft: '' });
    },
  },
  lifetimes: { detached() { this.cancelDraft(false); } },
  methods: {
    cancelDraft(render = true) {
      const request = this.draftRequest;
      this.draftRequest = null;
      request?.abort?.();
      if (render && (this.data.drafting || this.data.draftError)) this.setData({ drafting: false, draftError: '' });
    },
    onSummaryInput(event) {
      this.cancelDraft();
      if (this.data.generatedDraft) this.setData({ generatedDraft: '' });
      this.triggerEvent('change', { value: event.detail.value });
    },
    onSummaryFocus() { this.triggerEvent('editing'); },
    onSummaryBlur(event) {
      if (!this.draftRequest) this.completeSummary(event.detail.value);
    },
    completeSummary(value) {
      if (this.data.aiEnabled && !this.data.disabled && typeof value === 'string' && value.trim()) {
        this.triggerEvent('complete', { value, contextKey: this.data.contextKey });
      }
    },
    async onDraft() {
      const { content, value, contextKey, aiEnabled, disabled } = this.data;
      if (!aiEnabled || disabled || !content.trim() || this.draftRequest) return;
      this.triggerEvent('editing');
      const request = this.draftRequest = draftIssueSummary(content);
      this.setData({ drafting: true, draftError: '' });
      try {
        const draft = await request;
        if (this.draftRequest !== request || this.data.content !== content || this.data.value !== value || this.data.contextKey !== contextKey) return;
        this.setData({ generatedDraft: draft });
        this.triggerEvent('change', { value: draft });
        this.completeSummary(draft);
      } catch (error) {
        if (this.draftRequest === request) this.setData({ draftError: error.message || '起草失败，请手动填写' });
      } finally {
        if (this.draftRequest === request) {
          this.draftRequest = null;
          this.setData({ drafting: false });
        }
      }
    },
  },
});
