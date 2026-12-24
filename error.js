// error.js - picks what the error page (404.html) recommends: the page whose
// words are closest to the address that was asked for. They're in projects.js.

(function () {
	var asked = (location.protocol == "file:" ? "" : location.pathname).toLowerCase().replace(/\.html?$/, "").split(/[^a-z0-9]+/);
	var link = document.getElementById("recommended"), best = places[0], score = 0.59;

	// How many letters have to change to turn a into b (two swapped ones count once)
	function changes(a, b) {
		var d = [], i, j;
		for (i = 0; i <= a.length; i++) {
			d[i] = [i];
			for (j = 1; j <= b.length; j++) {
				d[i][j] = i == 0 ? j : Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] == b[j - 1] ? 0 : 1));
				if (i > 1 && j > 1 && a[i - 1] == b[j - 2] && a[i - 2] == b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
			}
		}
		return d[a.length][b.length];
	}

	places.forEach(function (place) {
		place.words.forEach(function (word) {
			asked.forEach(function (part) {
				if (part.length < 3) return;
				var alike = 1 - changes(part, word) / Math.max(part.length, word.length);
				if (part.indexOf(word) > -1) alike = Math.max(alike, 0.9);
				if (alike > score) { score = alike; best = place; }
			});
		});
	});

	link.textContent = best.name;
	link.href = best.link;
	// Opened from a folder, there's no server to find index.html
	if (location.protocol == "file:" && /\/$/.test(best.link)) link.href += "index.html";

	// The copyright line, as in the rest of the site
	var parts = /^\[(.+)\]\((.+)\)$/.exec(copyright), a = document.createElement("a");
	a.textContent = parts[1];
	a.href = parts[2];
	a.target = "_blank";
	a.rel = "noopener";
	document.getElementById("copyright").appendChild(a);
})();
