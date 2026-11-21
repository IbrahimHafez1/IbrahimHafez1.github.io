const directory = document.getElementById('tabs');
const tabs = Array.from(directory.querySelectorAll('a'));
const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
const portfolioTitle = document.title;

function showProject(activeTab) {
  tabs.forEach((tab, index) => {
    const selected = tab === activeTab;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    panels[index].hidden = !selected;
    if (selected) {
      const projectName = panels[index].querySelector('h3').textContent;
      document.title = `${projectName} | Ibrahim Hafez`;
    }
  });
}

function selectProject(tab) {
  showProject(tab);
  // Keep the project directory in view as readers move between records.
  if (location.hash !== tab.hash) history.pushState(null, '', tab.hash);
}

directory.setAttribute('role', 'tablist');
tabs.forEach((tab, index) => {
  const panel = panels[index];
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panel.id);
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  panel.tabIndex = 0;
  tab.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    selectProject(tab);
  });
  tab.addEventListener('keydown', event => {
    let destination;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        destination = (index + 1) % tabs.length;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        destination = (index + tabs.length - 1) % tabs.length;
        break;
      case 'Home': destination = 0; break;
      case 'End': destination = tabs.length - 1; break;
      case ' ':
        event.preventDefault();
        selectProject(tab);
        return;
      default: return;
    }
    event.preventDefault();
    // Arrow keys explore the list. Enter or Space opens the focused project.
    tab.tabIndex = -1;
    tabs[destination].tabIndex = 0;
    tabs[destination].focus();
  });
});
directory.addEventListener('focusout', event => {
  if (directory.contains(event.relatedTarget)) return;
  tabs.forEach(tab => {
    tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;
  });
});
function restoreProject() {
  const linkedTab = tabs.find(candidate => candidate.hash === location.hash);
  const activeTab = linkedTab || tabs[0];
  showProject(activeTab);
  if (!linkedTab) document.title = portfolioTitle;
  if (tabs.includes(document.activeElement)) activeTab.focus({ preventScroll: true });
}
restoreProject();
window.addEventListener('hashchange', restoreProject);
