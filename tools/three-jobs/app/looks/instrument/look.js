/* Night instrument (looks/instrument). No wire between the day and its panel: the selected cell is held in cerulean
   corner brackets and the panel's Day tab carries the same mark (look.css). This keeps the page's own line and notch
   away, and lights the weekday head of the selected day's column, as an instrument's cursor reads off its scale. */
(function (root) {
  'use strict';
  root.OverviewBinding = {
    place: function (ctx) {
      var host = ctx.root || document;
      var heads = host.querySelectorAll('.ov-dow > span');
      var col = ctx.mode === 'calendar' && ctx.cell && ctx.cell.classList.contains('ov-day') ? ctx.cell.getAttribute('data-col') : null;
      for (var i = 0; i < heads.length; i++) heads[i].classList.toggle('lk-col', String(i) === col);
    },
  };
})(window);
