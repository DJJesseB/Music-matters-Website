// Help stays outside #app so opening a guide never navigates away from a form.
export function bindManuals(nav, role, api) {
  document.getElementById('deskManual')?.remove();
  if (!role) return;
  const dialog = document.createElement('dialog');
  dialog.id = 'deskManual';
  dialog.setAttribute('aria-labelledby', 'manualTitle');
  dialog.innerHTML = `
    <div class="manual-bar">
      <div class="manual-top"><h2 id="manualTitle">DJ Desk help</h2>
        <button type="button" class="secondary" data-close>Close</button>
      </div>
      <label>Search this manual
        <input type="search" placeholder="Search topics and steps" autofocus>
      </label>
      <div role="status"></div>
    </div>
    <div class="manual-sections"></div>`;
  document.body.append(dialog);
  const search = dialog.querySelector('input');
  const status = dialog.querySelector('[role=status]');
  const contents = dialog.querySelector('.manual-sections');
  const title = dialog.querySelector('h2');
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  dialog.onclose = () => {
    if (!dialog.open) contents.replaceChildren();
  };

  function filter() {
    const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const topic of contents.children) {
      const text = topic.textContent.toLowerCase();
      topic.hidden = !terms.every(term => text.includes(term));
      topic.open = !topic.hidden && terms.length > 0;
      if (!topic.hidden) count++;
    }
    status.textContent = count ? count + (count === 1 ? ' topic' : ' topics') +
      (terms.length ? ' found' : ' · Select a topic to read the steps') : 'No matches. Try a shorter search.';
    dialog.scrollTop = 0;
  }
  search.oninput = filter;

  function section([heading, steps, links]) {
    const topic = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = heading;
    const list = document.createElement('ol');
    for (const step of steps) {
      const item = document.createElement('li');
      item.textContent = step;
      list.append(item);
    }
    topic.append(summary, list);
    for (const [name, url] of Object.entries(links || {})) {
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = name + ' ↗';
      link.setAttribute('aria-label', name + ' (opens in new tab)');
      topic.append(link);
    }
    return topic;
  }

  function addButton(kind, label) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'secondary manual-trigger';
    button.setAttribute('aria-haspopup', 'dialog');
    button.textContent = label;
    nav.insertBefore(button, nav.querySelector('#logout'));
    button.onclick = async () => {
      title.textContent = label;
      search.value = '';
      search.disabled = true;
      contents.replaceChildren();
      status.textContent = 'Loading manual…';
      dialog.showModal();
      try {
        const topics = await api('manuals/' + kind);
        if (!dialog.open || !dialog.isConnected || title.textContent !== label) return;
        contents.replaceChildren(...topics.map(section));
        search.disabled = false;
        filter();
        search.focus();
      } catch (error) {
        if (title.textContent === label) status.textContent = 'Could not load this manual. ' + error.message;
      }
    };
  }
  addButton('user', 'User manual');
  if (role === 'admin') addButton('admin', 'Admin manual');
}
