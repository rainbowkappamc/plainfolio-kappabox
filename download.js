// download.js - fills in a download page (public/latest_*.html) and starts the
// download. The page only says which project it is; the rest is in projects.js.

(function () {
	var $ = function (id) { return document.getElementById(id); };
	var name = document.body.getAttribute("data-project");
	var find = function (list, title) { return list.filter(function (one) { return one.title == title; })[0]; };
	var project = find(projects, name), info = downloads[name];
	var entry = find(credits.filter(function (page) { return page.entries; })[0].entries, name);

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

	function line(text, kind) {
		var p = document.createElement("p");
		p.className = kind;
		write(p, text);
		$("details").appendChild(p);
	}

	// ----------------------------------------------------------------- words

	write($("by"), "By " + entry.by + " / " + entry.release);
	$("name").textContent = name;
	$("get").href = info.file;
	write($("more"), info.more);
	write($("copyright"), copyright);

	entry.versions.forEach(function (v) {
		line((v.number ? v.number + " - " : "") + "[" + v.name + "](" + v.link + ") (" + v.date + ")", "version");
	});
	entry.text.forEach(function (text) { line(text, "about"); });
	line("Types: " + entry.types, "about");
	if (info.music.by) line("Background Music: " + info.music.name + " - " + info.music.by, "about");
	if (info.video) line("Background Video: " + info.video + " - [RainbowKappa](https://www.youtube.com/@RainbowKappa)", "about");
	(info.teams || []).forEach(function (title) {
		var team = find(credits[0].lists, title);
		line(title + ": " + team.people.map(function (person) { return person.link ? "[" + person.name + "](" + person.link + ")" : person.name; }).join(", "), "about");
	});

	// -------------------------------------------------------------- download

	var left = 3, timer;

	function count() {
		if (left > 0) {
			$("status").textContent = "Your download starts in " + left + "...";
			left--;
			timer = setTimeout(count, 1000);
			return;
		}
		started();
		location.href = info.file;
	}

	function started() {
		clearTimeout(timer);
		$("status").textContent = "Thanks for downloading! If it didn't start, press Download.";
	}

	$("get").onclick = started;   // the link itself does the downloading
	count();

	// ------------------------------------------------------- video and music

	var video = $("video"), start = project.from || 0;
	video.src = MEDIA + project.video + (start ? "#t=" + start : "");
	video.onended = function () { video.currentTime = start; video.play(); };
	video.play().catch(function () {});

	// Browsers may hold the music back until the visitor clicks the note.
	var song = new Audio(MEDIA + info.music.file);
	song.loop = true;
	song.volume = 0.6;
	song.onplay = song.onpause = function () { $("music").classList.toggle("off", song.paused); };
	$("track").textContent = info.music.name;
	$("music").onclick = function () { if (song.paused) song.play(); else song.pause(); };
	song.play().catch(function () {});
})();
