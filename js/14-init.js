/**
 * ============================================================================
 * 14. INITIALIZATION
 * ============================================================================
 */
window.addEventListener('DOMContentLoaded', async () => {
  State.load();
  await State.refreshAttachmentsMeta();
  renderApp();
});
