const root = document.querySelector('[data-lounge]');
const grid = root.querySelector('.ml-grid');
const profile = 'https://www.mixcloud.com/dj-jesseb/';

function card(show, index) {
    const article = document.createElement('article');
    article.className = 'ml-record';
    const frame = document.createElement('iframe');
    const url = new URL('https://player-widget.mixcloud.com/widget/iframe/');
    url.search = new URLSearchParams({'26':'1',picture:'1',dark:'1',feed:'/dj-jesseb/'+show.slug+'/'});
    frame.title = 'Play ' + show.title + ' by DJ Jesse B';
    frame.allow = 'encrypted-media; fullscreen; autoplay; web-share';
    frame.loading = index ? 'lazy' : 'eager';
    frame.src = url.href;
    const details = document.createElement('div');
    const label = document.createElement('h2');
    label.textContent = show.title;
    const style = document.createElement('p');
    style.textContent = show.style;
    const link = document.createElement('a');
    link.href = profile + show.slug + '/';
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Open on Mixcloud ↗';
    link.setAttribute('aria-label','Open '+show.title+' on Mixcloud');
    details.append(label, style);
    article.append(frame,details,link);
    return article;
}

async function render() {
    try {
        const response = await fetch('/dj-desk/api/mixcloud', {cache:'no-store',credentials:'omit'});
        if (!response.ok) throw Error();
        const {shows} = await response.json();
        if (!Array.isArray(shows)) throw Error();
        const visible = shows.filter(s => s.visible && /^[a-z0-9_-]+$/.test(s.slug));
        if (!visible.length) {
            grid.textContent = 'More music coming soon.';
            return;
        }
        grid.replaceChildren(...visible.map(card));
    } catch {
        grid.firstElementChild.prepend('The players are unavailable right now. ');
    }
}
render();
