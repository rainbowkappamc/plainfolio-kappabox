// menu.js - the title screen, the menu and the music.
// What it shows is all in projects.js.

(function () {
	// Old links to /index.html show up as just /
	if (location.protocol != "file:" && /\/index\.html$/.test(location.pathname)) {
		history.replaceState(null, "", location.pathname.replace(/index\.html$/, "") + location.search + location.hash);
	}

	var $ = function (id) { return document.getElementById(id); };
	var title = $("title"), menu = $("menu"), covers = $("covers"), video = $("video"), still = $("still");
	var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
	var readyTimer;
	var current = 0, switchTimer, showTimer;

	function play(v) { var p = v.play(); if (p) p.catch(function () {}); }

	// ------------------------------------------ title screen and loading

	// Everything the menu needs to open without a hitch: the fonts, paper and
	// covers, and enough of the first project's song and video to start playing.
	var parts = [], loaded = 0, target = 0, lastMove, titleFrame;

	function part() { var p = { done: 0 }; parts.push(p); return p; }

	function loadPicture(url) {
		var p = part(), img = new Image();
		img.onload = img.onerror = function () { p.done = 1; };
		img.src = url;
		p.img = img;   // held on to, so the browser keeps it ready
	}

	// The logo and characters go first, so they're there to be animated.
	var pictures = false;

	function loadTitle() {
		var waiting = title.querySelectorAll("img"), left = waiting.length;
		function one() { if (--left == 0) { pictures = true; loadEverything(); } }
		for (var i = 0; i < waiting.length; i++) {
			if (waiting[i].complete) { one(); continue; }
			waiting[i].onload = waiting[i].onerror = one;
		}
	}

	function loadEverything() {
		var first = projects[0], fonts;

		["asset/paper.png", "asset/tone.png", "asset/paper_black.png"].forEach(loadPicture);
		projects.forEach(function (project) { loadPicture(MEDIA + project.cover); });

		fonts = part();
		Promise.all([document.fonts.load("400 20px Text"), document.fonts.load("500 20px Text")])
			.then(function () { fonts.done = 1; }, function () { fonts.done = 1; });

		loadMedia(song, MEDIA + tracks[first.music].file);
		if (first.video) loadMedia(video, videoAddress(first));
	}

	// readyState goes from 0 (nothing) to 4 (can play through)
	function loadMedia(el, url) {
		var p = part();
		el.preload = "auto";
		el.src = url;
		p.media = el;
	}

	function videoAddress(project) { return MEDIA + project.video + (project.from ? "#t=" + project.from : ""); }

	function countLoaded() {
		var sum = 0;
		parts.forEach(function (p) { sum += p.media ? (p.media.error ? 1 : p.media.readyState / 4) : p.done; });
		return parts.length ? sum / parts.length : 0;
	}

	titleCharacters.forEach(function (character) {
		var box = document.createElement("div"), img = document.createElement("img");
		var unit = function (n) { return "calc(var(--s) * " + n + ")"; };
		box.className = "character " + character.from;
		box.style.left = unit(character.x - character.size / 2);
		box.style.top = unit(character.y - character.size / 2);
		box.style.width = unit(character.size);
		img.src = MEDIA + character.image;
		img.alt = "";
		img.style.transform = "rotate(" + character.turn + "deg)" + (character.flip ? " scaleX(-1)" : "");
		box.appendChild(img);
		$("logo").parentNode.insertBefore(box, $("loading"));
	});
	var characters = title.querySelectorAll(".character");

	var INTRO = 3200;    // the shortest the whole thing takes, in ms
	var GIVE_UP = 8000;  // stop waiting when nothing new has loaded for this long
	var LOGO = 0.35;     // the logo is full size at 35%, then the characters start

	var onTitle = true;

	function showTitle() {
		var before = performance.now();
		menu.hidden = true;
		title.hidden = false;
		title.className = "";
		video.pause();
		loaded = 0;
		target = 0;
		lastMove = before;
		draw();

		clearTimeout(readyTimer);
		cancelAnimationFrame(titleFrame);
		titleFrame = requestAnimationFrame(function tick(now) {
			var real = countLoaded(), most = Math.min(now - before, 50) / (calm ? 1 : INTRO);
			before = now;
			if (real > target) { target = real; lastMove = now; }
			if (!pictures) lastMove = now;
			if (now - lastMove > GIVE_UP) target = 1;
			loaded = Math.min(1, target, loaded + Math.max(0, most));
			draw();
			if (loaded < 1) titleFrame = requestAnimationFrame(tick);
			else readyTimer = setTimeout(ready, calm ? 0 : 900);   // the last character lands
		});
	}

	function draw() {
		var grow = Math.min(1, loaded / LOGO);
		grow = 1 - Math.pow(1 - grow, 3);
		$("logo").style.transform = "scale(" + grow + ")";
		$("fill").style.transform = "translateX(" + (loaded - 1) * 100 + "%)";
		$("percent").textContent = Math.floor(loaded * 100) + "%";
		for (var i = 0; i < characters.length; i++) {
			characters[i].classList.toggle("in", loaded >= LOGO + (1 - LOGO) * (i + 1) / characters.length - 0.0001);
		}
	}

	function ready() {
		title.classList.add("ready");
	}

	// Opens the menu, or one of the sections.
	function leaveTitle(name) {
		if (!onTitle || !title.classList.contains("ready")) return;
		onTitle = false;
		menu.inert = false;
		title.classList.remove("returning");
		title.classList.add("leaving");
		clearTimeout(readyTimer);
		readyTimer = setTimeout(function () { title.hidden = true; }, calm ? 0 : 1100);

		setBook(name == "works" ? null : sections[name]);
		menu.hidden = false;
		show(current);
		if (creditsOpen) video.pause();
	}

	// The same move backwards: the white comes down over the menu with the logo.
	// Everything is loaded already, so the buttons are there right away.
	function backToTitle() {
		onTitle = true;
		menu.inert = true;
		clearTimeout(readyTimer);
		title.hidden = false;
		title.className = "ready leaving";
		void title.offsetWidth;   // starts from the top
		title.className = "ready returning";
		fade(0, 800, function () { song.pause(); });
		readyTimer = setTimeout(function () { menu.hidden = true; video.pause(); }, calm ? 0 : 1100);
	}

	titleMenu.forEach(function (option, i) {
		var button = document.createElement(option.link ? "a" : "button");
		button.textContent = option.name;
		button.style.setProperty("--i", i);
		if (option.link) {
			button.href = option.link;
			if (/^https?:/.test(option.link)) { button.target = "_blank"; button.rel = "noopener"; }
			// Opened from a folder, there's no server to find a page's index.html
			else if (location.protocol == "file:" && /\/$/.test(option.link)) button.href += "index.html";
		}
		else { button.type = "button"; button.onclick = function () { leaveTitle(option.opens); }; }
		$("title_menu").appendChild(button);
	});

	// Moves through the buttons with the arrow keys: two in a row
	function moveFocus(by) {
		var buttons = $("title_menu").children, i = [].indexOf.call(buttons, document.activeElement) + by;
		if ([].indexOf.call(buttons, document.activeElement) < 0) i = 0;
		if (buttons[i]) buttons[i].focus();
	}

	// Once a project is up, gets the ones on both sides of it ready too.
	var nearby = [], nearbyTimer;

	function loadNearby() {
		clearTimeout(nearbyTimer);
		nearbyTimer = setTimeout(function () {
			nearby.forEach(function (el) { el.removeAttribute("src"); el.load(); });
			nearby = [];
			[1, -1].forEach(function (by) {
				var project = projects[neighbour(by)], el;
				if (!project.video || project == projects[current]) return;
				el = document.createElement("video");
				el.muted = true;
				el.preload = "auto";
				el.src = videoAddress(project);
				nearby.push(el);
			});
		}, 1500);
	}

	// ------------------------------------------------------------------ menu

	var MOST_BADGES = 3;

	function isRecent(day) {
		var age = day && Date.now() - new Date(day[0], day[1] - 1, day[2]);
		return !!day && age >= 0 && age < BADGE_DAYS * 24 * 60 * 60 * 1000;
	}

	function badgesOf(project) {
		var badges = [];
		if (isRecent(project.added)) badges.push("NEW");
		if (isRecent(project.updated)) badges.push("UPDATED");
		return badges.concat(project.badges || []).slice(0, MOST_BADGES);
	}

	projects.forEach(function (project, i) {
		var cover = document.createElement("button");
		cover.type = "button";
		cover.className = "cover";
		cover.setAttribute("aria-label", project.title);
		cover.style.backgroundImage = "url(" + MEDIA + project.cover + ")";
		var badges = badgesOf(project), holder;
		if (badges.length) {
			holder = document.createElement("span");
			holder.className = "badges";
			badges.forEach(function (name) {
				var badge = document.createElement("span");
				badge.className = name == "UPDATED" ? "badge updated" : "badge";
				badge.textContent = name;
				holder.appendChild(badge);
			});
			cover.appendChild(holder);
			cover.setAttribute("aria-label", project.title + ", " + badges.join(", ").toLowerCase());
		}
		cover.onclick = function () {
			if (i == current) openProject(); else go(i);
		};
		covers.appendChild(cover);
	});

	var PER_PAGE = 7;   // covers in the row at once
	var row = "";       // which ones are in it now

	// Lights up cover i. When it's on another page of the row, that page slides
	// in: from the right if we went right (by = 1), from the left if left (-1).
	function mark(i, by) {
		var list = [], members, n;
		for (n = 0; n < projects.length; n++) if (shown(n)) list.push(n);
		n = Math.floor(list.indexOf(i) / PER_PAGE) * PER_PAGE;
		members = list.slice(n, n + PER_PAGE);

		if (by && !calm && members.join() != row) slideRow(by);
		row = members.join();

		for (n = 0; n < projects.length; n++) {
			covers.children[n].classList.toggle("away", shown(n) && members.indexOf(n) < 0);
			covers.children[n].classList.toggle("on", n == i);
			covers.children[n].setAttribute("aria-current", n == i);
		}
		if (covers.scrollWidth > covers.clientWidth + 1) {
			covers.children[i].scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
		}
	}

	function slideRow(by) {
		var old = covers.parentNode.querySelector(".leaving");
		var how = { duration: 450, easing: "cubic-bezier(.2, .8, .3, 1)" };
		if (old) old.remove();

		old = covers.cloneNode(true);
		old.removeAttribute("id");
		old.className += " leaving";
		old.inert = true;
		old.style.left = covers.offsetLeft + "px";
		covers.parentNode.appendChild(old);

		old.animate([{ transform: "none" }, { transform: "translateX(" + -by * 100 + "vw)" }], how).onfinish = function () { old.remove(); };
		covers.animate([{ transform: "translateX(" + by * 100 + "vw)" }, { transform: "none" }], how);
	}

	function go(i, by) {
		current = i;
		mark(current, by);
		menu.classList.add("switching");
		clearTimeout(switchTimer);
		switchTimer = setTimeout(function () { show(current); }, 330);
	}

	function show(i) {
		var project = projects[i];

		mark(i);
		$("by").textContent = "By " + project.by + " / ";
		project.tags.forEach(function (tag) {
			var b = document.createElement("button");
			b.type = "button";
			b.className = "tag";
			b.textContent = tag;
			b.title = "Only show this kind of project";
			b.onclick = function () { setFilter(filter == tag ? "" : tag); };
			$("by").appendChild(b);
		});
		markTags();
		$("name").textContent = project.title;
		$("text").textContent = "";
		project.text.forEach(function (line) {
			var p = document.createElement("p");
			p.textContent = line;
			$("text").appendChild(p);
		});
		$("open").href = project.link;
		$("address").textContent = project.link.replace(/^https?:\/\/|\/$/g, "");

		video.hidden = !project.video;
		still.hidden = !!project.video;
		clearTimeout(showTimer);
		video.onplaying = null;

		if (project.video) {
			// Wait for the first picture so it fades in from black, but not forever.
			video.onplaying = reveal;
			// Already there when it came from the title screen
			if (video.getAttribute("src") != videoAddress(project)) video.src = videoAddress(project);
			video.onended = function () { video.currentTime = project.from || 0; play(video); };
			play(video);
			showTimer = setTimeout(reveal, 700);
		} else {
			video.pause();
			still.style.backgroundImage = "url(" + MEDIA + project.cover + ")";
			reveal();
		}
		playMusic(project.music);
		loadNearby();
	}

	function reveal() {
		clearTimeout(showTimer);
		video.onplaying = null;
		menu.classList.remove("switching");
	}

	// ---------------------------------------------------------------- filter

	// Clicking a tag keeps only the projects that share it. Clicking it again
	// brings everything back.
	var filter = "";

	function shown(i) { return !filter || projects[i].tags.indexOf(filter) > -1; }

	function setFilter(tag) {
		var left = 0;
		filter = tag;
		for (var i = 0; i < projects.length; i++) {
			covers.children[i].classList.toggle("gone", !shown(i));
			covers.children[i].tabIndex = shown(i) ? 0 : -1;
			if (shown(i)) left++;
		}
		$("prev").disabled = $("next").disabled = left < 2;
		mark(current);
		markTags();
	}

	function markTags() {
		var tags = $("by").querySelectorAll(".tag");
		for (var i = 0; i < tags.length; i++) {
			tags[i].classList.toggle("on", tags[i].textContent == filter);
			tags[i].setAttribute("aria-pressed", tags[i].textContent == filter);
		}
	}

	// --------------------------------------------------------------- credits

	// What's open: the credits or one of the sections, and which page of it
	var book = credits, page = 0, pageTimer;

	// The date in updated.txt. Browsers can't read that file when index.html is
	// opened straight from a folder, so then it's the date of index.html itself.
	var updated = new Date(document.lastModified).toLocaleString("en-US", { year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit" }).replace(",", "");

	if (location.protocol != "file:") {
		fetch("updated.txt", { cache: "no-cache" })
			.then(function (file) { if (!file.ok) throw 0; return file.text(); })
			.then(function (text) { if (text.trim()) updated = text.trim(); })
			.catch(function () {});
	}

	// Goes up by one every birthday
	function age() {
		var now = new Date(), years = now.getFullYear() - birthday[0];
		var month = now.getMonth() + 1, had = month > birthday[1] || (month == birthday[1] && now.getDate() >= birthday[2]);
		return had ? years : years - 1;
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

	// One project on the versions page
	function buildEntry(entry) {
		var box = document.createElement("div");
		function line(tag, name, text) {
			var el = document.createElement(tag);
			if (name) el.className = name;
			write(el, text);
			box.appendChild(el);
		}
		box.className = "list wide entry";
		line("h3", "", "[" + entry.title + "](" + entry.link + ")");
		line("p", "", "By " + entry.by + " / " + entry.release);
		entry.versions.forEach(function (v) {
			line("p", "version", (v.number ? v.number + " - " : "") + "[" + v.name + "](" + v.link + ") (" + v.date + ")");
		});
		entry.text.forEach(function (text) { line("p", "about", text); });
		line("p", "about", "Types: " + entry.types);
		return box;
	}

	function picture(info) {
		var el = document.createElement(info.video ? "video" : "img");
		el.className = "picture";
		if (info.video) {
			el.muted = el.loop = el.playsInline = true;
			el.src = videoAddress(info);
			play(el);
		} else {
			el.alt = "";
			el.src = MEDIA + info.image;
		}
		return el;
	}

	function buildPage(info) {
		var el = document.createElement("div"), head = document.createElement("h2"), lists = document.createElement("div");
		el.className = "page";
		head.textContent = info.title;
		lists.className = "lists";
		(info.entries || []).forEach(function (entry) { lists.appendChild(buildEntry(entry)); });
		(info.lists || []).forEach(function (list) {
			var box = document.createElement("div"), name = document.createElement("h3");
			box.className = list.wide ? "list wide" : "list";
			write(name, list.link ? "[" + list.title + "](" + list.link + ")" : list.title);
			if (list.image || list.video) box.appendChild(picture(list));
			box.appendChild(name);
			if (list.date) {
				var date = document.createElement("p");
				date.textContent = list.date;
				box.appendChild(date);
			}
			(list.text || []).forEach(function (text) {
				var line = document.createElement("p");
				write(line, text.replace("{updated}", updated).replace("{age}", age()));
				box.appendChild(line);
			});
			(list.people || []).forEach(function (person) {
				var line = document.createElement("p"), who = document.createElement(person.link ? "a" : person.by ? "b" : "span");
				who.textContent = person.name;
				if (person.link) { who.href = person.link; who.target = "_blank"; who.rel = "noopener"; }
				line.appendChild(who);
				if (person.by) line.appendChild(document.createTextNode(" - " + person.by));
				box.appendChild(line);
			});
			lists.appendChild(box);
		});
		if (info.empty && !lists.children.length) {
			var empty = document.createElement("p");
			empty.textContent = info.empty;
			lists.className += " list";
			lists.appendChild(empty);
		}
		el.appendChild(head);
		if (info.bottom) {
			var bottom = document.createElement("p");
			bottom.className = "copyright";
			write(bottom, copyright);
			el.appendChild(bottom);
		}
		el.appendChild(lists);
		return el;
	}

	// Goes one page left (-1) or right (1). Past the last page comes the first
	// again, and with a single page it slides around to itself.
	function turnPage(by) {
		page = (page + by + book.length) % book.length;
		slidePage(by);
	}

	function slidePage(by) {
		var pages = $("pages"), old, fresh;

		clearTimeout(pageTimer);
		while (pages.children.length > 1) pages.removeChild(pages.firstChild);
		old = pages.firstChild;

		fresh = buildPage(book[page]);
		fresh.classList.add(by > 0 ? "right" : "left");
		pages.appendChild(fresh);
		void fresh.offsetWidth;   // starts the slide from outside
		fresh.classList.remove("left", "right");
		old.classList.add(by > 0 ? "left" : "right");
		pageTimer = setTimeout(function () { pages.removeChild(old); }, 450);
	}

	function firstPage() {
		clearTimeout(pageTimer);
		page = 0;
		$("pages").textContent = "";
		$("pages").appendChild(buildPage(book[0]));
	}

	var creditsOpen = false, creditsTimer;

	function toggleCredits() {
		// From one of the sections, go over to the credits
		if (creditsOpen && book != credits) {
			book = credits;
			page = 0;
			slidePage(1);
			markCredits();
			return;
		}
		creditsOpen = !creditsOpen;
		book = credits;
		if (creditsOpen) firstPage();
		clearTimeout(creditsTimer);
		menu.classList.remove("credits_closing");
		void menu.offsetWidth;   // always starts from the left
		menu.classList.toggle("credits_open", creditsOpen);
		menu.classList.toggle("credits_closing", !creditsOpen);
		markCredits();

		if (creditsOpen) {
			creditsTimer = setTimeout(function () { video.pause(); }, 450);
		} else {
			if (projects[current].video) play(video);
			creditsTimer = setTimeout(function () { menu.classList.remove("credits_closing"); }, 450);
		}
	}

	function markCredits() {
		var on = creditsOpen && book == credits;
		$("credits_button").classList.toggle("on", on);
		$("credits_button").setAttribute("aria-expanded", on);
		$("credits").inert = !creditsOpen;
		$("info").inert = menu.querySelector(".row").inert = creditsOpen;
	}

	// Opens a section, or closes whatever is open (null), while the menu is hidden
	function setBook(pages) {
		clearTimeout(creditsTimer);
		creditsOpen = !!pages;
		book = pages || credits;
		if (pages) firstPage();
		menu.classList.remove("credits_closing");
		menu.classList.toggle("credits_open", creditsOpen);
		markCredits();
	}

	// The next project to the left (-1) or right (1), skipping hidden ones.
	function step(by) {
		var i;
		if (creditsOpen) return turnPage(by);
		i = neighbour(by);
		if (i != current) go(i, by);
	}

	function neighbour(by) {
		var i = current;
		do { i = (i + by + projects.length) % projects.length; } while (!shown(i));
		return i;
	}

	function openProject() { window.open(projects[current].link, "_blank", "noopener"); }

	// ----------------------------------------------------------------- music

	var LOUD = 0.6;
	var song = new Audio(), playing = "", muted = false, fadeTimer;
	song.loop = true;

	function fade(to, ms, done) {
		var from = song.volume, start = Date.now();
		clearInterval(fadeTimer);
		fadeTimer = setInterval(function () {
			var t = Math.min(1, (Date.now() - start) / ms);
			song.volume = from + (to - from) * t;
			if (t == 1) { clearInterval(fadeTimer); if (done) done(); }
		}, 30);
	}

	// Projects that share a song keep it going without a restart.
	function playMusic(name) {
		if (name == playing) { play(song); fade(LOUD, 500); return; }
		playing = name;
		fade(0, song.paused ? 1 : 250, function () {
			if (song.getAttribute("src") != MEDIA + tracks[name].file) song.src = MEDIA + tracks[name].file;
			song.muted = muted;
			play(song);
			fade(LOUD, 600);
		});
		$("track").textContent = tracks[name].name;
		$("track").className = "";
		void $("track").offsetWidth;   // restarts the animation
		$("track").className = "wipe";
	}

	function toggleMusic() {
		muted = !muted;
		song.muted = muted;
		$("music").classList.toggle("off", muted);
	}

	// -------------------------------------------------------------- controls

	write($("copyright"), copyright);
	$("title_button").onclick = backToTitle;
	$("prev").onclick = function () { step(-1); };
	$("next").onclick = function () { step(1); };
	$("music").onclick = toggleMusic;
	$("credits_button").onclick = toggleCredits;
	$("page_prev").onclick = function () { turnPage(-1); };
	$("page_next").onclick = function () { turnPage(1); };

	document.addEventListener("keydown", function (e) {
		if (e.ctrlKey || e.altKey || e.metaKey) return;
		if (onTitle) {
			if (e.key == "ArrowLeft") moveFocus(-1);
			else if (e.key == "ArrowRight") moveFocus(1);
			else if (e.key == "ArrowUp") moveFocus(-2);
			else if (e.key == "ArrowDown") moveFocus(2);
			// With nothing chosen, Enter is the first button
			else if (e.key == "Enter" && !e.repeat && !title.contains(document.activeElement)) { e.preventDefault(); $("title_menu").children[0].click(); }
			return;
		}
		if (e.key == "ArrowLeft") step(-1);
		else if (e.key == "ArrowRight") step(1);
		else if (creditsOpen && (e.key == "ArrowUp" || e.key == "ArrowDown")) {
			e.preventDefault();
			$("pages").lastChild.lastChild.scrollBy({ top: (e.key == "ArrowUp" ? -1 : 1) * innerHeight * .25, behavior: calm ? "auto" : "smooth" });
		}
		else if (e.key == "c" || e.key == "C") toggleCredits();
		else if (e.key == "Escape" && creditsOpen && book == credits) toggleCredits();
		else if (e.key == "Escape") backToTitle();
		else if (e.key == "m" || e.key == "M") toggleMusic();
		else if (e.key == "Enter" && !creditsOpen && (document.activeElement == document.body || document.activeElement.className.indexOf("cover") == 0) && !e.repeat) { e.preventDefault(); openProject(); }
	});

	var lastWheel = 0;
	menu.addEventListener("wheel", function (e) {
		var now = Date.now(), by = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
		if (Math.abs(by) < 8 || now - lastWheel < 350) return;
		// Let a credits page that is too tall scroll normally
		var tall = creditsOpen && $("pages").lastChild.lastChild;
		if (tall && tall.scrollHeight > tall.clientHeight + 1) return;
		lastWheel = now;
		step(by > 0 ? 1 : -1);
	}, { passive: true });

	var touchX = null, touchY;
	$("screen").parentNode.addEventListener("touchstart", function (e) { touchX = e.target.closest("#covers") ? null : e.touches[0].clientX; touchY = e.touches[0].clientY; }, { passive: true });
	menu.addEventListener("touchend", function (e) {
		if (touchX === null) return;
		var moved = e.changedTouches[0].clientX - touchX;
		// Mostly sideways, so scrolling up and down doesn't count
		if (Math.abs(moved) > 60 && Math.abs(moved) > Math.abs(e.changedTouches[0].clientY - touchY)) step(moved < 0 ? 1 : -1);
	});

	showTitle();
	loadTitle();
})();
