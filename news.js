// news.js - fills in the news page (news/index.html) from "news" in projects.js.

(function () {
	var box = document.getElementById("news");

	function add(to, tag, text) {
		var el = document.createElement(tag);
		if (text) write(el, text);
		to.appendChild(el);
		return el;
	}

	// Adds text to el, turning [words](address) into links.
	function write(el, text) {
		text.split(/(\[[^\]]+\]\([^)]+\))/).forEach(function (bit) {
			var link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(bit), a;
			if (!link) return el.appendChild(document.createTextNode(bit));
			a = document.createElement("a");
			a.textContent = link[1];
			a.href = link[2];
			a.target = "_blank";
			a.rel = "noopener";
			el.appendChild(a);
		});
	}

	news.forEach(function (item) {
		var el = add(box, "div"), show;
		el.className = item.wide ? "list wide" : "list";
		if (item.video) {
			show = add(el, "video");
			show.muted = show.loop = show.playsInline = true;
			show.src = MEDIA + item.video + (item.from ? "#t=" + item.from : "");
			show.play().catch(function () {});
		} else if (item.image) {
			show = add(el, "img");
			show.alt = "";
			show.src = MEDIA + item.image;
		}
		if (show) show.className = "picture";
		add(el, "h3", item.link ? "[" + item.title + "](" + item.link + ")" : item.title);
		if (item.date) add(el, "p", item.date);
		(item.text || []).forEach(function (text) { add(el, "p", text); });
	});

	if (!news.length) {
		box.className += " list";
		add(box, "p", "Nothing here yet.");
	}
})();
