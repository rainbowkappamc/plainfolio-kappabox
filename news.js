// news.js - the news page (news/index.html): the articles of the last days, a few
// at a time, and each article on its own (news/?post=its-id).
//
// The articles are in news/news.json, a list in any order:
//
//	[
//		{
//			"title": "Something new",
//			"added": [2027, 1, 1],
//			"image": "img/something.png",
//			"text": ["What happened.", "And [more](https://play.kappabox.live/)."]
//		},
//		{ "source": "Shift RPG", "feed": "../public/shiftrpg/news.json" }
//	]
//
// The first one is an article. It can have:
//
//   title    needed
//   added    needed: year, month, day. One in the future waits for its day.
//   updated  year, month, day, if it changed later. Moves it back up.
//   badges   others next to NEW and UPDATED: ["DEMO"]
//   image    a picture
//   video    or a video (with "from": the second to start at)
//   text     the lines of the article; [words](address) makes a link
//   link     goes to this address instead of showing the text
//   source   which project or site it's from
//   id       its address, news/?post=id. Made from the title without one, so set
//            it if you might change the title.
//
// The second one asks another site for its posts. "feed" is a file on that site
// with a list just like this one, and "source" is the name shown. With "post" it
// only takes the one with that id. When the file isn't there, it's left out.
//
// Posts from social media work the same way, and a click goes to the post:
//
//		{ "source": "Bluesky", "bluesky": "kappabox.live", "personal": true },
//		{ "source": "X", "feed": "x.json", "personal": true },
//		{ "source": "YouTube", "youtube": "UC-6KTLmvYaFOLJkCfGorj7Q", "personal": true },
//		{ "source": "Twitch", "twitch": "rainbowkappattv", "name": "RainbowKappa", "personal": true }
//
// "bluesky" is a handle. It needs no key, and leaves out reposts and replies.
// x.json is made by GitHub when there's a key for X (see tools/x-posts.js).
// Without one there's no such file, so X is off.
//
// "youtube" is a channel's id, not its handle. GitHub gets the new videos of every
// channel listed here and saves them in youtube.json (see tools/youtube.js). With a
// key, premieres and planned streams say when they start and stay on top until then.
//
// "twitch" is a channel's name. While it's live, "name is live on Twitch!" is at the
// top, checked every two minutes, without a key. With a key for Twitch, past streams
// and the next planned one show up too (see tools/twitch.js).
//
// "personal": true makes them red, for a personal account. Without it they're blue,
// for official ones. A single article can have it too.
//
// Pictures and links are looked up from where the .json file is, on every site.
// How many days and articles are shown is in projects.js.

(function () {
	var $ = function (id) { return document.getElementById(id); };
	var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
	var DAY = 24 * 60 * 60 * 1000;
	var file = location.pathname.split("/").pop();   // empty on a server
	var asked = new URLSearchParams(location.search);
	var articles = [], recent = [], page = 0, moving;

	// -------------------------------------------------------------- articles

	// Dates from a time in milliseconds, where the visitor is
	function dayFrom(time) {
		var day = new Date(time);
		return [day.getFullYear(), day.getMonth() + 1, day.getDate()];
	}

	function latestDay(article) {
		if (article.live) return Date.now() + DAY;       // first of all
		if (article.starts) return Date.now();   // stays on top until it starts
		var added = dayOf(article.added), updated = article.updated ? dayOf(article.updated) : added;
		return Math.max(added, updated <= Date.now() ? updated : added);
	}

	function slug(text) { return String(text).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
	function idOf(article) { return article.id || slug(article.title) || article.added.join("-"); }

	// Takes in the articles of the list at that address. ask is what news.json
	// said about it, when it's another site's.
	function take(list, address, ask) {
		list.forEach(function (one) {
			var article = {}, key;
			if (!one || !one.title || !Array.isArray(one.added)) return;
			if (ask && ask.post && idOf(one) != ask.post) return;
			for (key in one) article[key] = one[key];
			article.title = String(article.title);
			article.text = [].concat(article.text || []).map(String);
			["link", "image", "video"].forEach(function (what) {
				if (article[what]) article[what] = safeLink(new URL(article[what], address).href);
			});
			// A premiere or stream: until it starts it has a badge, then it counts
			// as posted at that time.
			if (article.starts > Date.now()) {
				article.badges = [article.premiere ? "PREMIERE" : "STREAM"].concat(article.badges || []);
			} else if (article.starts) {
				article.added = dayFrom(article.starts);
				article.time = article.starts;
				delete article.starts;
			}
			article.id = idOf(article);
			if (ask) {
				article.source = article.source || ask.source;
				article.personal = ask.personal;
				// So two sites can use the same id
				if (ask.source) article.id = slug(ask.source) + "-" + article.id;
			}
			if (dayOf(article.added) <= Date.now()) articles.push(article);   // later ones wait for their day
		});

		sortOut();
	}

	// Puts the newest first and picks the ones to show
	function sortOut() {
		articles.sort(function (a, b) { return latestDay(b) - latestDay(a) || (b.time || 0) - (a.time || 0); });
		// The last NEWS_DAYS days. In a quiet spell, the days up to the newest one.
		var newest = articles.length ? latestDay(articles[0]) : 0, now = Date.now();
		var end = newest > now - NEWS_DAYS * DAY ? now : newest;
		recent = articles.filter(function (article) { return latestDay(article) > end - NEWS_DAYS * DAY; }).slice(0, MOST_NEWS);
	}

	function addressOf(article) { return article.link ? safeLink(article.link) : "news/" + file + "?post=" + encodeURIComponent(article.id); }
	function pageAddress(n) { return "news/" + file + (n ? "?page=" + (n + 1) : ""); }
	function dateText(day) { return day[0] + "." + day[1] + "." + day[2]; }

	function add(to, tag, name, text) {
		var el = document.createElement(tag);
		if (name) el.className = name;
		if (text) el.textContent = text;
		to.appendChild(el);
		return el;
	}

	function addMedia(to, article, name) {
		var el;
		if (article.video) {
			el = add(to, "video", name);
			el.muted = el.loop = el.playsInline = true;
			el.src = article.video + (article.from ? "#t=" + article.from : "");
			if (!calm) el.play().catch(function () {});
		} else {
			el = add(to, "img", name);
			el.alt = "";
			el.src = article.image || MEDIA + "images/title/LegacySite_Logo.png";
		}
	}

	function dateLine(article) {
		if (article.live) return "Live now" + (article.source ? " / " + article.source : "");
		if (article.starts) {
			return (article.premiere ? "Premieres " : "Streams ") + dateText(dayFrom(article.starts)) + ", " +
				new Date(article.starts).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) + (article.source ? " / " + article.source : "");
		}
		return dateText(article.added) + (article.updated ? " (Updated " + dateText(article.updated) + ")" : "") + (article.source ? " / " + article.source : "");
	}

	// ------------------------------------------------------------------ list

	function buildPage() {
		var el = document.createElement("div");
		el.className = "rows";
		recent.slice(page * NEWS_PER_PAGE, (page + 1) * NEWS_PER_PAGE).forEach(function (article) {
			var row = add(el, "a", article.personal ? "article personal" : "article"), thumb = add(row, "span", "thumb"), words = add(row, "span", "words");
			row.href = addressOf(article);
			if (row.origin != location.origin) { row.target = "_blank"; row.rel = "noopener"; }
			addMedia(thumb, article);
			addBadges(thumb, article.live ? { badges: ["LIVE"] } : article);
			add(words, "span", "date", dateLine(article));
			add(words, "span", "title", article.title);
			add(words, "span", "goes", location.protocol == "file:" && !article.link ? addressOf(article) : row.href.replace(/^https?:\/\//, ""));
		});
		if (!recent.length) add(el, "p", "none", empty);
		return el;
	}

	function pages() { return Math.max(1, Math.ceil(recent.length / NEWS_PER_PAGE)); }

	function markCount() {
		var first = page * NEWS_PER_PAGE + 1, last = Math.min(recent.length, first + NEWS_PER_PAGE - 1);
		$("count").textContent = recent.length ? first + (last > first ? "-" + last : "") + " of " + recent.length : "";
		$("newer").disabled = page == 0;
		$("older").disabled = page >= pages() - 1;
	}

	function showList() {
		page = Math.min(Math.max(page, 0), pages() - 1);
		$("news").textContent = "";
		$("news").appendChild(buildPage());
		markCount();
	}

	// Next (1): everything slides to the right, with the next page coming in from
	// the left. Previous (-1) goes the other way.
	function turn(by) {
		var box = $("news"), old, fresh;
		if (page + by < 0 || page + by >= pages()) return;
		page += by;

		clearTimeout(moving);
		while (box.children.length > 1) box.removeChild(box.firstChild);
		old = box.firstChild;
		fresh = buildPage();
		fresh.classList.add(by > 0 ? "left" : "right");
		box.appendChild(fresh);
		void fresh.offsetWidth;   // starts the slide from outside
		fresh.classList.remove("left", "right");
		old.classList.add(by > 0 ? "right" : "left");
		old.inert = true;
		moving = setTimeout(function () { old.remove(); }, calm ? 0 : 600);

		markCount();
		// So coming back from an article lands on the same page
		try { history.replaceState(null, "", pageAddress(page)); } catch (e) {}
	}

	// --------------------------------------------------------------- article

	function showArticle(article) {
		var box = $("news"), at = recent.indexOf(article), el;
		document.body.classList.add("reading");
		document.title = article.title + " - KappaBox.LIVE";
		$("heading").textContent = article.title;
		box.textContent = "";
		el = add(box, "article", "post");
		add(el, "p", "date", dateLine(article));
		if (article.image || article.video) addMedia(el, article);
		article.text.forEach(function (line) { write(add(el, "p"), line); });
		if (article.link) write(add(el, "p"), "[" + article.link + "](" + article.link + ")");
		$("back").href = pageAddress(at < 0 ? 0 : Math.floor(at / NEWS_PER_PAGE));
	}

	function show() {
		var id = asked.get("post"), found = id && articles.filter(function (article) { return article.id == id; })[0];
		if (found) return showArticle(found);
		if (id && waiting) return;   // it may still come from another site
		showList();
	}

	// ----------------------------------------------------------------- start

	var waiting = 0, touchX = null, touchY;
	var empty = "Nothing here yet.";
	var firstPage = page = (parseInt(asked.get("page"), 10) || 1) - 1;
	var home = new URL("news/news.json", document.baseURI).href;

	function get(address) {
		return fetch(address, { cache: "no-cache" }).then(function (answer) {
			if (!answer.ok) throw 0;
			return answer.json();
		});
	}

	// ---------------------------------------------------------------- Bluesky

	var BLUESKY = "https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?filter=posts_no_replies&limit=100&actor=";

	// Their list of posts, turned into articles
	function fromBluesky(answer) {
		return (answer.feed || []).filter(function (item) {
			return !item.reason && !item.reply;   // a reason means it's a repost or pinned
		}).map(function (item) {
			var post = item.post, day = new Date(post.record.createdAt), text = (post.record.text || "").trim();
			var embed = post.embed || {}, media = embed.media || embed;
			var image = media.images && media.images[0] ? media.images[0].thumb : media.external && media.external.thumb || media.thumbnail;
			return {
				id: post.uri.split("/").pop(),
				title: text.split("\n")[0] || "New post",
				added: dayFrom(day),
				time: +day,
				image: image,
				link: "https://bsky.app/profile/" + post.author.handle + "/post/" + post.uri.split("/").pop()
			};
		});
	}

	// ----------------------------------------------------------------- Twitch

	// Twitch has a picture of every running stream. For a channel that isn't live
	// the address leads to another picture, which tells the two apart.
	function checkLive(ask) {
		var preview = "https://static-cdn.jtvnw.net/previews-ttv/live_user_" + ask.twitch.toLowerCase() + "-440x248.jpg";

		return fetch(preview, { cache: "no-cache" }).then(function (answer) {
			var id = "live-" + ask.twitch.toLowerCase(), live = answer.ok && !answer.redirected;
			var there = articles.some(function (article) { return article.id == id; });
			if (live == there) return false;

			articles = articles.filter(function (article) { return article.id != id; });
			if (live) articles.push({
				id: id, live: true, source: ask.source, personal: ask.personal, text: [],
				title: (ask.name || ask.twitch) + " is live on Twitch!",
				added: dayFrom(Date.now()),
				image: preview + "?" + Date.now(),
				link: "https://www.twitch.tv/" + ask.twitch
			});
			sortOut();
			return true;
		}).catch(function () { return false; });
	}

	function watchLive(asks) {
		function check() {
			if (document.hidden) return;
			asks.forEach(function (ask) {
				checkLive(ask).then(function (changed) {
					if (changed && !document.body.classList.contains("reading")) showList();
				});
			});
		}
		if (!asks.length) return;
		check();
		setInterval(check, 2 * 60 * 1000);
		document.addEventListener("visibilitychange", check);
	}

	function start(list) {
		var asks = list.filter(function (one) { return one && (one.feed || one.bluesky || one.youtube || one.twitch); });
		watchLive(asks.filter(function (ask) { return ask.twitch; }));
		waiting = asks.length;
		take(list, home);
		show();

		asks.forEach(function (ask) {
			var address = ask.youtube ? new URL("youtube.json", home).href : ask.twitch ? new URL("twitch.json", home).href : ask.bluesky ? BLUESKY + encodeURIComponent(ask.bluesky) : new URL(ask.feed, home).href;
			var posts = get(address);
			if (ask.bluesky) posts = posts.then(fromBluesky);
			if (ask.youtube) posts = posts.then(function (channels) { return channels[ask.youtube] || []; });
			if (ask.twitch) posts = posts.then(function (channels) { return channels[ask.twitch.toLowerCase()] || []; });
			posts
				.then(function (list) { take(list, address, ask); })
				.catch(function () {})   // not there: show the rest
				.then(function () {
					waiting--;
					if (document.body.classList.contains("reading")) return;
					if (!page) page = firstPage;
					show();
				});
		});
	}

	if (window.sampleNews) start(sampleNews);
	else get(home).then(start).catch(function () {
		if (location.protocol == "file:") empty = "The news only loads on the live site, not from a folder.";
		start([]);
	});

	$("newer").onclick = function () { turn(-1); };
	$("older").onclick = function () { turn(1); };

	document.addEventListener("keydown", function (e) {
		if (e.ctrlKey || e.altKey || e.metaKey || document.body.classList.contains("reading")) return;
		if (e.key == "ArrowLeft") turn(-1);
		else if (e.key == "ArrowRight") turn(1);
	});
	$("news").addEventListener("touchstart", function (e) { touchX = e.touches[0].clientX; touchY = e.touches[0].clientY; }, { passive: true });
	$("news").addEventListener("touchend", function (e) {
		var moved = e.changedTouches[0].clientX - touchX;
		if (document.body.classList.contains("reading")) return;
		// Follows the finger: the next page comes in from the left
		if (Math.abs(moved) > 60 && Math.abs(moved) > Math.abs(e.changedTouches[0].clientY - touchY)) turn(moved > 0 ? 1 : -1);
	});
})();
