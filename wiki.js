// Baut Menü, Startseite, Suche und Blättern aus den Artikeln in index.html.
// Neuer Artikel: <article id="..."> mit <h1> in die passende <section class="kat">, mehr ist nicht nötig.
(() => {
	const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
	const zeichen = {
		start: '<path d="M5 21V4M5 5h12l-2.5 4L17 13H5"/>',
		charakter: '<circle cx="12" cy="8" r="4"/><path d="M4.5 21c.6-4.2 3.5-6.5 7.5-6.5s6.9 2.3 7.5 6.5"/>',
		jobs: '<rect x="3" y="7.5" width="18" height="12.5" rx="2"/><path d="M8.5 7.5V5a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 5v2.5M3 13h18"/>',
		geld: '<path d="M3.5 9.5 12 4l8.5 5.5zM5.5 9.5V17M10 9.5V17M14 9.5V17M18.5 9.5V17M3.5 20h17"/>',
		fahrzeuge: '<path d="M4 16.5v-4l2-5.5h12l2 5.5v4zM4 12.5h16"/><circle cx="7.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/>',
		handy: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
		recht: '<path d="M12 3 4.5 6v5.5c0 4.5 3 7.8 7.5 9.5 4.5-1.7 7.5-5 7.5-9.5V6z"/>',
		gangs: '<circle cx="8" cy="9" r="3"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M2.5 19c.4-3.3 2.5-5 5.5-5s5.1 1.7 5.5 5M15 14.2c3.5-.5 6 1.3 6.5 4.8"/>',
		wohnen: '<path d="M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5M10 20v-5.5h4V20"/>',
		belohnungen: '<path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0zM7.5 5.5h-3c0 3 1 4.5 3.3 4.8M16.5 5.5h3c0 3-1 4.5-3.3 4.8M12 13.5V17M8.5 20h7M10 17h4"/>',
		stadt: '<path d="M12 21c4.5-4.7 6.5-8 6.5-11a6.5 6.5 0 0 0-13 0c0 3 2 6.3 6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
	};
	const symbol = id => `<svg class="symbol" viewBox="0 -960 960 960" aria-hidden="true"><path d="${symbole[id] ?? symbole.sonst}"/></svg>`;
	// Trennstellen für lange Wörter auf schmalen Knöpfen
	const trenne = t => t.replace(/(Überwachungs|Bekannt|Ermittlungs|Geld|Dienst)(?=kameras|schaften|druck|automaten|fahrzeuge)/g, '$1&shy;');
	for (const z of $$('.zahl')) z.innerHTML = z.innerHTML.replace(/ \$/g, '&nbsp;$'); // price and sign stay in one line
	const kats = $$('.kat').map(e => ({ id: e.id.slice(2), titel: e.dataset.titel, bild: e.dataset.bild, artikel: $$('article', e) }));
	const alle = kats.flatMap(k => k.artikel.map(e => ({ e, k, id: e.id, titel: $('h1', e).textContent })));
	const leiste = $('#leiste'), menue = $('#menue'), feld = $('#suche input'), treffer = $('#treffer'), start = $('#start');
	document.documentElement.classList.add('js');

	for (const k of kats) {
		const eigene = alle.filter(a => a.k === k), links = eigene.map(a => `<a href="#${a.id}">${a.titel}</a>`);
		menue.insertAdjacentHTML('beforeend', `<button type="button" aria-expanded="false" data-k="${k.id}"><svg viewBox="0 0 24 24" aria-hidden="true">${zeichen[k.id] ?? ''}</svg>${k.titel}</button><ul hidden>${links.map(l => `<li>${l}</li>`).join('')}</ul>`);
		$('#kategorien').insertAdjacentHTML('beforeend', `<section><img src="bilder/${k.bild}.jpg" alt="" loading="lazy"><h2><svg viewBox="0 0 24 24" aria-hidden="true">${zeichen[k.id] ?? ''}</svg>${k.titel}</h2><nav aria-label="${k.titel}">${eigene.map(a => `<a href="#${a.id}">${symbol(a.id)}<span>${trenne(a.titel)}</span>${symbol('pfeil')}</a>`).join('')}</nav></section>`);
		eigene.forEach((a, i) => {
			a.e.insertAdjacentHTML('afterbegin', `<p class="pfad"><a href="#">Wiki</a> / ${k.titel}</p>`);
			const v = eigene[i - 1], n = eigene[i + 1];
			if (v || n) a.e.insertAdjacentHTML('beforeend', `<nav class="weiter" aria-label="Weitere Artikel">${v ? `<a href="#${v.id}"><small>Zurück</small>${v.titel}</a>` : ''}${n ? `<a href="#${n.id}"><small>Weiter</small>${n.titel}</a>` : ''}</nav>`);
		});
	}
	const oeffne = id => $$('button', menue).forEach(b => {
		const an = b.dataset.k === id;
		b.setAttribute('aria-expanded', an);
		b.nextElementSibling.hidden = !an;
	});
	menue.addEventListener('click', e => {
		const b = e.target.closest('button');
		if (b) oeffne(b.getAttribute('aria-expanded') === 'true' ? '' : b.dataset.k);
	});

	const zeige = teil => $$('.an').concat(teil).forEach(e => e.classList.toggle('an', e === teil));
	function gehe() {
		const a = alle.find(x => x.id === decodeURIComponent(location.hash.slice(1)));
		feld.value = '';
		leiste.classList.remove('sucht');
		zeige(a ? a.e : start);
		oeffne(a?.k.id);
		$$('a[aria-current]', menue).forEach(l => l.removeAttribute('aria-current'));
		if (a) $(`a[href="#${a.id}"]`, menue).setAttribute('aria-current', 'page');
		document.title = (a ? a.titel + ' · ' : '') + 'Dodo Roleplay Wiki';
		klappe(false);
		scrollTo(0, 0);
	}
	addEventListener('hashchange', gehe);

	// Suche: alle Wörter müssen vorkommen, Treffer im Titel zuerst. Umlaute gehen auch als ae, oe, ue.
	const glatt = t => t.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
	const sauber = t => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
	for (const a of alle) {
		a.stuecke = $$('p:not(.pfad), li, tr, dd, h2, h3, figcaption, .teile div', a.e).filter(e => !e.closest('.weiter')).map(e => (e.matches('tr, figcaption, .teile div') ? [...e.childNodes].map(n => n.textContent.trim()).filter(Boolean).join(', ') : e.textContent).replace(/\s+/g, ' ').trim()).filter(Boolean);
		a.suche = glatt(a.titel + ' ' + a.k.titel + ' ' + a.stuecke.join(' '));
		a.kopf = glatt(a.titel);
		a.ueber = glatt($$('h2, h3, b', a.e).map(e => e.textContent).join(' '));
	}
	function suche() {
		const worte = glatt(feld.value).split(/\s+/).filter(Boolean);
		leiste.classList.toggle('sucht', worte.length > 0);
		if (!worte.length) return gehe();
		const punkte = a => worte.reduce((s, w) => s + (a.kopf.startsWith(w) ? 9 : a.kopf.includes(w) ? 6 : a.ueber.includes(w) ? 3 : 1), 0);
		const funde = alle.filter(a => worte.every(w => a.suche.includes(w))).sort((a, b) => punkte(b) - punkte(a));
		const hell = t => sauber(t).split(/(\s+)/).map(x => worte.some(w => glatt(x).includes(w)) ? `<mark>${x}</mark>` : x).join('');
		treffer.innerHTML = `<h1>Suche</h1>` + (funde.map(a => {
			const mit = a.stuecke.filter(t => worte.some(w => glatt(t).includes(w))), s = mit.find(t => t.length > 30) ?? mit[0] ?? a.stuecke[0];
			return `<a href="#${a.id}"><b>${hell(a.titel)}</b><small>${a.k.titel}</small><span>${hell(s.length > 170 ? s.slice(0, 168) + ' …' : s)}</span></a>`;
		}).join('') || '<p>Kein Artikel gefunden.</p>');
		zeige(treffer);
		scrollTo(0, 0);
	}
	feld.addEventListener('input', suche);
	$('#suche').addEventListener('submit', e => {
		e.preventDefault();
		const erster = $('a', treffer);
		if (feld.value.trim() && erster) erster.click();
	});
	treffer.addEventListener('click', e => { if (e.target.closest('a')?.hash === location.hash) gehe(); });

	const klappe = an => { leiste.classList.toggle('offen', an); $('#auf').setAttribute('aria-expanded', an); $('#auf').textContent = an ? 'Schließen' : 'Menü'; };
	$('#auf').addEventListener('click', () => klappe(!leiste.classList.contains('offen')));

	const gross = $('dialog');
	$('main').addEventListener('click', e => {
		if (!e.target.matches('figure img, .brief img')) return;
		$('img', gross).src = e.target.src;
		$('img', gross).alt = e.target.alt;
		gross.showModal();
	});
	gross.addEventListener('click', () => gross.close());
	gehe();
})();
