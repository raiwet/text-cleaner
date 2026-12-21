(function () {
	const $ = id => document.getElementById(id), box = $('text');
	const past = [], future = [], LIMIT = 100;
	const many = (n, one, more) => `${n.toLocaleString()} ${n === 1 ? one : more || one + 's'}`;

	// The box starts a few lines tall and grows with what's in it (up to most of the window)
	const wide = matchMedia('(min-width: 960px)');
	function grow() {
		box.style.height = '';
		box.style.height = Math.min(box.scrollHeight + 4, innerHeight * 0.6) + 'px';
	}
	wide.addEventListener('change', grow);
	function refresh() {
		grow();
		const c = Text.count(box.value);
		$('counts').textContent = [many(c.words, 'word'), many(c.chars, 'character'), many(c.lines, 'line')].join(' · ');
		$('undo').disabled = !past.length;
		$('redo').disabled = !future.length;
	}

	function put(text) {
		past.push(box.value);
		if (past.length > LIMIT) past.shift();
		future.length = 0;
		box.value = text;
		refresh();
	}

	// Changes the selected part, or everything when nothing is selected
	function change(fn) {
		const { value, selectionStart: a, selectionEnd: b } = box, some = b > a && !(a === 0 && b === value.length);
		const before = some ? value.slice(a, b) : value, after = fn(before);
		if (after === before) return { changed: false, some };
		const top = box.scrollTop;
		put(some ? value.slice(0, a) + after + value.slice(b) : after);
		box.setSelectionRange(some ? a : 0, some ? a + after.length : 0);
		box.scrollTop = top;
		return { changed: true, some };
	}

	function say(text) { $('status').textContent = text; }

	document.querySelectorAll('[data-do]').forEach(button => button.addEventListener('click', () => {
		if (!box.value) return say('Add some text first.');
		const r = change(Text.actions[button.dataset.do]), name = button.textContent;
		say(r.changed ? `${name}: done${r.some ? ' for the selected part' : ''}.` : `${name}: nothing to change${r.some ? ' in the selected part' : ''}.`);
	}));

	$('replace-form').addEventListener('submit', e => {
		e.preventDefault();
		const find = $('find').value;
		if (!find) return say('Type what to find first.');
		let count = 0;
		try {
			change(s => {
				const r = Text.replace(s, find, $('with').value, { regex: $('regex').checked, matchCase: $('case').checked });
				count = r.count;
				return r.text;
			});
			say(count ? `Replaced ${many(count, 'match', 'matches')}.` : 'No matches.');
		} catch (err) {
			say("That pattern isn't valid.");
		}
	});

	const step = (from, to) => {
		if (!from.length) return;
		to.push(box.value);
		box.value = from.pop();
		say('');
		refresh();
	};
	$('undo').addEventListener('click', () => step(past, future));
	$('redo').addEventListener('click', () => step(future, past));
	$('clear').addEventListener('click', () => { if (box.value) put(''); say(''); box.focus(); });
	$('paste').addEventListener('click', async () => {
		try {
			const text = await navigator.clipboard.readText();
			if (text) put(text);
			say('');
		} catch (e) {
			say("Couldn't read the clipboard. Paste into the box instead.");
		}
	});
	$('copy').addEventListener('click', async () => {
		try {
			await navigator.clipboard.writeText(box.value);
			$('copy').textContent = 'Copied';
		} catch (e) {
			$('copy').textContent = "Couldn't copy";
		}
		setTimeout(() => { $('copy').textContent = 'Copy'; }, 1500);
	});
	box.addEventListener('input', () => { future.length = 0; say(''); refresh(); });
	refresh();
})();
