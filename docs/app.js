(function () {
	const $ = id => document.getElementById(id), textBox = $('text');
	const undoSteps = [], redoSteps = [], LIMIT = 100;
	const plural = (n, one, more) => `${n.toLocaleString()} ${n === 1 ? one : more || one + 's'}`;

	// The box starts a few lines tall and grows with what's in it (up to most of the window)
	const wide = matchMedia('(min-width: 960px)');
	function growToFit() {
		textBox.style.height = '';
		textBox.style.height = Math.min(textBox.scrollHeight + 4, innerHeight * 0.6) + 'px';
	}
	wide.addEventListener('change', growToFit);
	function refresh() {
		growToFit();
		const c = Text.count(textBox.value);
		$('counts').textContent = [plural(c.words, 'word'), plural(c.chars, 'character'), plural(c.lines, 'line')].join(' · ');
		$('undo').disabled = !undoSteps.length;
		$('redo').disabled = !redoSteps.length;
	}

	function setText(text) {
		undoSteps.push(textBox.value);
		if (undoSteps.length > LIMIT) undoSteps.shift();
		redoSteps.length = 0;
		textBox.value = text;
		refresh();
	}

	// Changes the selected part, or everything when nothing is selected
	function applyChange(fn) {
		const { value, selectionStart: a, selectionEnd: b } = textBox, some = b > a && !(a === 0 && b === value.length);
		const before = some ? value.slice(a, b) : value, after = fn(before);
		if (after === before) return { changed: false, some };
		const top = textBox.scrollTop;
		setText(some ? value.slice(0, a) + after + value.slice(b) : after);
		textBox.setSelectionRange(some ? a : 0, some ? a + after.length : 0);
		textBox.scrollTop = top;
		return { changed: true, some };
	}

	function showStatus(text) { $('status').textContent = text; }

	document.querySelectorAll('[data-do]').forEach(button => button.addEventListener('click', () => {
		if (!textBox.value) return showStatus('Add some text first.');
		const r = applyChange(Text.actions[button.dataset.do]), name = button.textContent;
		showStatus(r.changed ? `${name}: done${r.some ? ' for the selected part' : ''}.` : `${name}: nothing to change${r.some ? ' in the selected part' : ''}.`);
	}));

	$('replace-form').addEventListener('submit', e => {
		e.preventDefault();
		const find = $('find-text').value;
		if (!find) return showStatus('Type what to find first.');
		let count = 0;
		try {
			applyChange(s => {
				const r = Text.replace(s, find, $('replace-with').value, { regex: $('use-regex').checked, matchCase: $('match-case').checked });
				count = r.count;
				return r.text;
			});
			showStatus(count ? `Replaced ${plural(count, 'match', 'matches')}.` : 'No matches.');
		} catch (err) {
			showStatus("That pattern isn't valid.");
		}
	});

	const moveStep = (from, to) => {
		if (!from.length) return;
		to.push(textBox.value);
		textBox.value = from.pop();
		showStatus('');
		refresh();
	};
	$('undo').addEventListener('click', () => moveStep(undoSteps, redoSteps));
	$('redo').addEventListener('click', () => moveStep(redoSteps, undoSteps));
	$('clear').addEventListener('click', () => { if (textBox.value) setText(''); showStatus(''); textBox.focus(); });
	$('paste').addEventListener('click', async () => {
		try {
			const text = await navigator.clipboard.readText();
			if (text) setText(text);
			showStatus('');
		} catch (e) {
			showStatus("Couldn't read the clipboard. Paste into the box instead.");
		}
	});
	$('copy').addEventListener('click', async () => {
		try {
			await navigator.clipboard.writeText(textBox.value);
			$('copy').textContent = 'Copied';
		} catch (e) {
			$('copy').textContent = "Couldn't copy";
		}
		setTimeout(() => { $('copy').textContent = 'Copy'; }, 1500);
	});
	textBox.addEventListener('input', () => { redoSteps.length = 0; showStatus(''); refresh(); });
	refresh();
})();
