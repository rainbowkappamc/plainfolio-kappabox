// main.js - language switch for the whole site.
//
// Every page stays in the language it was written in until you add a
// translation. Anything without one (a blog post, for example) is left alone.
//
// TEXT:   add the translation to the tag itself. Use data-jp for Japanese and
//         data-en for English:
//             <p data-jp="Japanese text here">Hello!</p>
//             <p data-en="English text here">(written in Japanese)</p>
//
// IMAGES: save the Japanese one next to the original with _jp on the end
//         (blurb.png and blurb_jp.png), then add the original's name here:

var jpImages = [
	"logomain.png",
	"blurb.png",
	"nav_home.gif", "nav_home-over.gif"
];

var language = findLanguage();
var preloaded = [];

// 1. the address (?lang=jp)  2. the last choice  3. the visitor's browser
function findLanguage() {
	var match = /[?&]lang=(en|jp)(&|$)/.exec(location.search);
	var saved = null;

	if (match) {
		try { localStorage.setItem("lang", match[1]); } catch (e) {}
		return match[1];
	}

	try { saved = localStorage.getItem("lang"); } catch (e) {}
	if (saved == "en" || saved == "jp") return saved;

	return /^ja/i.test(navigator.language || "") ? "jp" : "en";
}

// Gives back the right file for the current language: "blurb.png" stays
// "blurb.png" in English and becomes "blurb_jp.png" in Japanese.
function languageFile(file) {
	if (language == "jp") {
		for (var i = 0; i < jpImages.length; i++) {
			if (jpImages[i] == file) return file.replace(/\.(\w+)$/, "_jp.$1");
		}
	}
	return file;
}

function translatePage() {
	var all = document.getElementsByTagName("*");
	var i, text, file, wanted;

	document.documentElement.lang = (language == "jp") ? "ja" : "en";

	for (i = 0; i < all.length; i++) {
		text = all[i].getAttribute("data-" + language);
		if (text !== null) {
			if (all[i].tagName == "IMG") all[i].alt = text;
			else all[i].innerHTML = text;
		}
	}

	for (i = 0; i < document.images.length; i++) {
		file = (document.images[i].getAttribute("src") || "").replace(/^images\//, "");
		wanted = languageFile(file);
		if (wanted != file) document.images[i].src = "images/" + wanted;
	}
}

// The language in use goes on top. Clicking reloads the page in the other one.
function setUpFlags() {
	var link = document.getElementById("language");
	var other = (language == "jp") ? "en" : "jp";
	if (!link) return;

	document.getElementById("flag_" + language).className = "flag_front";
	document.getElementById("flag_" + other).className = "flag_back";
	link.href = location.pathname + "?lang=" + other;
}

// Load the menu's lit images early so the first hover is instant.
function preloadHovers() {
	for (var i = 0; i < document.images.length; i++) {
		if (document.images[i].name) {
			preloaded[i] = new Image();
			preloaded[i].src = "images/" + languageFile(document.images[i].name + "-over.gif");
		}
	}
}

translatePage();
setUpFlags();
preloadHovers();
