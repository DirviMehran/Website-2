/* Public, read-only citation snapshot. No API credentials in the browser. */
(async () => {
  const list = document.querySelector('[data-scholar-list]');
  const heading = document.querySelector('[data-scholar-heading]');
  const status = document.querySelector('[data-scholar-status]');
  if (!list || !heading || !status) return;
  const sources = [
    'https://raw.githubusercontent.com/DirviMehran/Website-2/main/data/scholar-top5.json',
    'data/scholar-top5.json'
  ];
  const make = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };
  for (const source of sources) {
    try {
      const response = await fetch(source, {cache:'no-cache', credentials:'omit', signal:AbortSignal.timeout(6000)});
      if (!response.ok) continue;
      const data = await response.json();
      if (data.author_id !== 'D-9KQQYAAAAJ' || !Array.isArray(data.articles) || data.articles.length !== 5) continue;
      if (data.articles.some(a => typeof a.title !== 'string' || !a.title.trim() || !Number.isInteger(a.citations) || a.citations < 0 || typeof a.citation_id !== 'string' || !a.citation_id.startsWith('D-9KQQYAAAAJ:'))) continue;
      const date = new Date(data.updated_at);
      if (!Number.isFinite(date.getTime())) continue;
      const fragment = document.createDocumentFragment();
      const sorted = [...data.articles].sort((a,b)=>b.citations-a.citations);
      for (const a of sorted) {
        const article = make('article', null, 'pub');
        article.append(make('span', a.year || '—', 'year'));
        const details = make('div');
        const h3 = make('h3');
        const title = make('a', a.title);
        const url = new URL('https://scholar.google.com/citations');
        url.searchParams.set('view_op','view_citation');
        url.searchParams.set('hl','en');
        url.searchParams.set('user','D-9KQQYAAAAJ');
        url.searchParams.set('citation_for_view',a.citation_id);
        title.href = url.href;
        title.target = '_blank'; title.rel = 'noopener noreferrer';
        h3.append(title); details.append(h3);
        details.append(make('p',[a.authors,a.publication].filter(Boolean).join(' · ')));
        details.append(make('span','Cited by '+a.citations.toLocaleString('en-GB'),'citation-count'));
        article.append(details); fragment.append(article);
      }
      list.replaceChildren(fragment);
      heading.textContent = 'Top 5 most-cited publications';
      status.textContent = 'Google Scholar · Updated '+date.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})+(Date.now()-date.getTime()>15*86400000?' · Snapshot may be out of date':'');
      return;
    } catch (_) { /* Retain existing selected publications on failure. */ }
  }
})();
