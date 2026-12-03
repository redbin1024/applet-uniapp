const { payloadOf, taskFor, advance } = require('../../services/supplementTasks');
Component({
  properties: {
    plan: { type: Object, value: null },
    expert: Boolean, complete: Boolean, visible: Boolean, feedbackOnly: Boolean, missingDetails: Boolean,
  },
  data: { eligible: false, status: '', message: '', entry: null, busy: false, hasTask: false },
  observers: {
    'plan, visible, expert, complete'(plan, visible) {
      this.syncPlan(plan, visible);
    },
  },
  pageLifetimes: {
    hide() { this.pageHidden = true; this.stop(); },
    show() { this.pageHidden = false; this.syncPlan(this.data.plan, this.data.visible); },
  },
  lifetimes: { detached() { this.stop(); } },
  methods: {
    stop() {
      if (this.editingKey) {
        this.editingKey = null;
        this.triggerEvent('dismissfeedback');
      }
      clearTimeout(this.timer);
      this.activeTask = null;
    },
    syncPlan(plan, visible) {
      this.stop();
      let body, message = '';
      if (visible && this.data.expert && this.data.complete && !this.pageHidden) {
        try { body = payloadOf(plan, { allowMissingAction: true, allowMissingEvidence: true }); }
        catch (error) { message = error.message; }
      }
      this.body = body;
      this.pollCount = 0;
      this.setData({ eligible: !!body, status: '', hasTask: false, entry: null, busy: false, message });
      if (!body) return;
      const task = this.activeTask = taskFor(body);
      this.renderTask(task);
      if (task.request) task.request.then(() => this.renderTask(task));
    },
    renderTask(task) {
      if (task !== this.activeTask) return;
      clearTimeout(this.timer);
      this.setData({ status: task.status, hasTask: !!task.taskId, message: task.message, entry: task.result, busy: !!task.request });
      if (!task.message && !task.request && ['PENDING','PROCESSING'].includes(task.status)) {
        if ((this.pollCount || 0) >= 30) {
          this.setData({ message: '整理仍在进行，可稍后继续查询' });
          return;
        }
        this.timer = setTimeout(() => this.run(false), 2000);
      }
    },
    async run(submit, action) {
      const task = this.activeTask;
      if (!task || !this.body || task !== taskFor(this.body) || task.request) return;
      this.pollCount = submit ? 0 : (this.pollCount || 0) + 1;
      this.setData({ busy: true });
      const payload = submit ? { ...this.body, action } : this.body;
      await advance(task, payload, submit);
      this.renderTask(task);
    },
    onTaskTap() {
      this.pollCount = 0;
      const task = this.activeTask;
      if (!task || !this.body || task.request || task.status === 'SUCCEEDED') return;
      if (task.taskId && task.status !== 'FAILED') {
        this.run(false);
        return;
      }
      this.editingKey = task.key;
      this.triggerEvent('openfeedback', {
        key: task.key,
        title: this.body.title,
      });
    },

    confirmFeedback(key, text) {
      const task = this.activeTask;
      if (!this.data.visible || !this.data.complete || !task || this.editingKey !== key || task.key !== key ||
          !this.body || task !== taskFor(this.body) || task.request || (task.taskId && task.status !== 'FAILED')) {
        return '报告状态已更新，请重新打开反馈';
      }
      const action = text.trim();
      if (!action || action.length > 2000) return '请填写 1 至 2000 字的处理办法';
      this.editingKey = null;
      this.run(true, action);
      return '';
    },
  },
});
