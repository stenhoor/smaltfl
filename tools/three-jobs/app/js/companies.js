// companies.js: the companies of the prototype, one press apart (window.COMPANIES), for the menu at the rail's top left.
//
// Each page loads it before js/shell.js. Each entry: { id, name, href, here }: href is that company's page as reached
// from the page loaded now (so it works from file:// and from the site), here marks the page on screen. A page says
// which company it is with data-company on <html>; a page that says none is Larkspur's. Without this file the menu is
// as it always was.
(function () {
  'use strict';
  var here = document.documentElement.getAttribute('data-company') || 'larkspur';
  var up = here === 'larkspur' ? '' : '../';
  window.COMPANIES = [
    { id: 'larkspur', name: 'Larkspur estate', href: up + 'index.html', here: here === 'larkspur' },
    { id: 'coffee', name: 'Smalt Coffee & Tea', href: up + 'coffee/index.html', here: here === 'coffee' },
  ];
})();
