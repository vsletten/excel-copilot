/**
 * Commands for Excel ribbon integration
 */

Office.onReady(() => {
  // Initialize command handlers
});

/**
 * Shows the task pane
 * @param event
 */
function showTaskpane(event: Office.AddinCommands.Event) {
  // The task pane will be shown automatically when the ribbon button is clicked
  event.completed();
}

// Make functions available to Office
(Office as any).actions = {
  showTaskpane
};