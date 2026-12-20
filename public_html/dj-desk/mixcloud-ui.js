export function showSlug(value) {
    const url = new URL(value.trim());
    const match = url.pathname.match(/^\/dj-jesseb\/([a-z0-9_-]{1,200})\/?$/i);
    if (url.protocol !== 'https:' || !['mixcloud.com','www.mixcloud.com'].includes(url.host)
        || url.username || url.password || !match) throw Error('Paste a public DJ Jesse B Mixcloud show URL.');
    return match[1].toLowerCase();
}

export async function mixcloudDesk({app, api, head}) {
    const endpoint = 'admin/mixcloud';
    const data = await api(endpoint);
    if (location.hash !== '#mix-lounge') return;
    app.innerHTML = head('MUSIC', 'Mix Lounge',
        'The first visible mix is featured on your homepage. Changes apply to your website only.',
        '<a class="secondary" href="/mix-lounge/" target="_blank" rel="noopener">View lounge ↗</a>') +
        `<form id="mix-library">
          <div class="actions"><button type="button" data-add>+ Add mix</button>
          <button type="submit">Save changes</button></div>
          <p role="status" aria-live="polite"></p><div data-rows></div>
        </form>`;
    const form = app.querySelector('#mix-library');
    const list = form.querySelector('[data-rows]');
    const status = form.querySelector('[role=status]');
    let pending = false;
    function warn(event) {
        if (pending && form.isConnected) { event.preventDefault(); event.returnValue = ''; }
    }
    window.addEventListener('beforeunload', warn);
    window.addEventListener('hashchange', () => window.removeEventListener('beforeunload', warn), {once:true});
    function refresh(changed = true) {
        if (changed) { pending = true; status.textContent = 'Unsaved changes'; }
        let featured = false;
        Array.from(list.children).forEach((row, i) => {
            const visible = row.querySelector('[name=visible]').checked;
            row.querySelector('legend').textContent = (i+1) + ' · ' +
                (visible ? (featured ? 'In lounge' : 'Homepage feature') : 'Hidden');
            featured ||= visible;
            row.querySelector('[data-up]').disabled = i === 0;
            row.querySelector('[data-down]').disabled = !row.nextElementSibling;
        });
    }
    function add(show) {
        const row = document.createElement('fieldset');
        row.className = 'panel';
        row.style.cssText = 'min-width:0;margin:18px 0;padding:18px;display:grid;gap:12px';
        row.innerHTML = `<legend></legend>
            <label>Mix title<input name="title" maxlength="100" required placeholder="Dance Mix 02"></label>
            <label>Style<input name="style" maxlength="60" placeholder="Live EDM &amp; Dance"></label>
            <label>Public Mixcloud show link<input name="link" type="url" required placeholder="https://www.mixcloud.com/dj-jesseb/…"></label>
            <label><input type="checkbox" style="width:auto" name="visible"> Show on website</label>
            <div class="actions" style="display:flex;flex-wrap:wrap;gap:8px">
            <button type="button" class="secondary" data-up>Move up</button>
            <button type="button" class="secondary" data-down>Move down</button>
            <button type="button" class="secondary" data-feature>Feature on homepage</button>
            <button type="button" class="secondary" data-remove>Remove</button></div>`;
        const field = name => row.querySelector('[name='+name+']');
        if (show) {
            field('title').value = show.title;
            field('style').value = show.style;
            field('link').value = 'https://www.mixcloud.com/dj-jesseb/'+show.slug+'/';
            field('visible').checked = show.visible;
        }
        row.querySelector('[data-up]').onclick = () => { row.previousElementSibling?.before(row); refresh(); };
        row.querySelector('[data-down]').onclick = () => { row.nextElementSibling?.after(row); refresh(); };
        row.querySelector('[data-feature]').onclick = () => {
            field('visible').checked = true;
            list.prepend(row); refresh(); field('title').focus();
        };
        row.querySelector('[data-remove]').onclick = () => {
            if (confirm('Remove this listing from the website when you save? The Mixcloud upload stays online.')) {
                row.remove(); refresh();
            }
        };
        list.append(row);
        if (!show) { refresh(); field('title').focus(); }
    }
    data.shows.forEach(add);
    refresh(false);
    form.querySelector('[data-add]').onclick = () => add(null);
    form.oninput = () => refresh();
    form.onsubmit = async event => {
        event.preventDefault();
        if (form.inert) return;
        try {
            const shows = Array.from(list.children, row => {
                const field = name => row.querySelector('[name='+name+']');
                let slug;
                try { slug = showSlug(field('link').value); }
                catch (error) { field('link').focus(); throw error; }
                return {title:field('title').value.trim(), style:field('style').value.trim(),
                    visible:field('visible').checked, slug};
            });
            form.inert = true;
            status.textContent = 'Saving…';
            const result = await api(endpoint, 'POST', {revision:data.revision, shows});
            data.revision = result.revision;
            pending = false;
            status.textContent = 'Saved. ' + shows.filter(s=>s.visible).length + ' visible on your website.';
        } catch (error) { status.textContent = error.message; }
        finally { form.inert = false; }
    };
}
