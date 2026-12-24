// shared.js - what both the menu and the news page use: links in text, and badges.

// Only ordinary web addresses, since news can come from other sites.
function safeLink(address) {
	return /^\s*[a-z][a-z0-9+.-]*:/i.test(address) && !/^\s*(https?|mailto):/i.test(address) ? "" : address;
}

// Adds text to el, turning [words](address) into links.
function write(el, text) {
	text.split(/(\[[^\]]+\]\([^)]+\))/).forEach(function (bit) {
		var link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(bit), a;
		if (!link || !safeLink(link[2])) return el.appendChild(document.createTextNode(link ? link[1] : bit));
		a = document.createElement("a");
		a.textContent = link[1];
		a.href = link[2];
		a.target = "_blank";
		a.rel = "noopener";
		el.appendChild(a);
	});
}

var MOST_BADGES = 3;

function dayOf(day) { return new Date(day[0], day[1] - 1, day[2]); }

function isRecent(day) {
	var age = day && Date.now() - dayOf(day);
	return !!day && age >= 0 && age < BADGE_DAYS * 24 * 60 * 60 * 1000;
}

// Puts an entry's badges in the corner of el. Returns their names.
function addBadges(el, entry) {
	var badges = [], holder;
	if (isRecent(entry.added)) badges.push("NEW");
	if (isRecent(entry.updated)) badges.push("UPDATED");
	badges = badges.concat(entry.badges || []).slice(0, MOST_BADGES);
	if (!badges.length) return badges;

	holder = document.createElement("span");
	holder.className = "badges";
	badges.forEach(function (name) {
		var badge = document.createElement("span");
		badge.className = name == "UPDATED" ? "badge updated" : name == "LIVE" ? "badge live" : "badge";
		badge.textContent = name;
		holder.appendChild(badge);
	});
	el.appendChild(holder);
	return badges;
}
