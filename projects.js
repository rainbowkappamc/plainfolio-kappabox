// projects.js - everything shown in the menu, in the order it appears.
//
//   cover   picture in the bottom row
//   video   plays on the right (muted). Leave it out to use the cover instead.
//   from    the second to start the video at (optional)
//   tags    clickable, to show only the projects with the same one
//   music   which entry of "tracks" to play
//   link    opened by Enter, or by clicking the cover again
//   added   year, month, day it was put up, for the NEW badge (optional)
//   updated the same, for the UPDATED badge (optional)
//   badges  any others, that stay until you remove them: ["DEMO"] (optional)
//
// A cover shows up to three badges.

var MEDIA = "public/asset/";

var tracks = {
	main:    { file: "bgm/LuigiMansionZone.mp3",       name: "Luigi's Mansion Zone / Trivia Beta64 Party" },
	boat:    { file: "bgm/whistleboatmix.mp3",         name: "I Got Banned From Scott Boat (Whistle Mix) / Scott Boat" },
	sun:     { file: "bgm/sunworld.mp3",               name: "What a Wonderful World (Cover) / Suncracker0" },
	kisser:  { file: "bgm/boykisserang_hqmix1.mp3",    name: "Opening Theme / BoyKisserang" },
	bandy:   { file: "bgm/bandypointsawardsmix.mp3",   name: "Awards Mix / Bandy Points" },
	falling: { file: "bgm/fff.mp3",                    name: "Free Falling Fantasy / Shift RPG" }
};

// How many days the NEW and UPDATED badges stay on a cover
var BADGE_DAYS = 14;

var projects = [
	{
		title: "Shift RPG",
		added: [2026, 12, 24],
		by: "KappaBox LIVE RMGC",
		tags: ["Original Work"],
		text: [
			"Shift RPG: The War Called Growing Up is a JRPG (Japanese Styled Role Playing Game) taking place in the parallel fantasy world of Travesty. Following the adorkable 14 year old Makoto Natsuki as Soul Solstice, he holds a weapon as powerful as any gun or sword, a camera he holds near and dear. Stay tuned for more information on the game!"
		],
		cover: "images/works/shiftrpg.png",
		video: "video/ps2likefogtest.mp4",
		music: "falling",
		link: "https://shiftrpg-warcalledgrowingup.com/"
	},
	{
		title: "Trivia Beta64 Party",
		by: "RainbowKappa, CNR Team",
		tags: ["Jackbox Modification"],
		text: [
			"It's the first ever Betacon convention, a gaming convention for the famous content creator Beta64! However, the convention turns quickly into a quirky murder game, featuring a number of community members, you'll need to answer community-centric trivia to have a chance of surviving the hands of a new yet oddly familiar host!",
			"A modification of Jackbox Games' Trivia Murder Party 2, featuring overhauled voiceovers, music, trivia, and graphics."
		],
		cover: "images/works/triviabetaparty.png",
		video: "video/triviabetapartyv5.mp4",
		from: 5,
		music: "main",
		link: "http://triviabetaparty.kappabox.live/"
	},
	{
		title: "Scott Boat",
		by: "RainbowKappa, CNR Team",
		tags: ["Jackbox Modification"],
		text: [
			"Hey All, Scott Here! In this modded version of Joke Boat, you and the crew will perform quick-witted comedy, as your luncheon at a local Bojangles turns into comedic chaos.",
			"A modification of Jackbox Games' Joke Boat for the Beta64 Community. Also references the Scott The Woz Community."
		],
		cover: "images/works/scottboat.png",
		video: "video/scottboatv2beta.mp4",
		from: 25.5,
		music: "boat",
		link: "http://scottboat.kappabox.live/"
	},
	{
		title: "Beta64 Goes On Wipeout",
		by: "CNR Team",
		tags: ["Cheese Nips Rescue"],
		text: [
			"An ordinary dinner party spirals out of control into TV's number one family friendly game show. Oh and a court case.",
			"The second prototype for Cheese Nips Rescue 3, the third and in-development entry of a Beta64 fangame series for Dreams on PlayStation 4 and 5."
		],
		cover: "images/works/wipeout.png",
		music: "main",
		link: "http://bgowo.kappabox.live/"
	},
	{
		title: "Wii Music: Rii-Arranged",
		by: "Wii Music Rii-Arranged Team",
		tags: ["Wii Music Modification"],
		text: [
			"This mod adds new songs, new tutes, and new ways to jam out alone or with friends! Wii Music is back and better than it ever was!",
			"A modification of the Wii game Wii Music, designed to add new content such as music and other miscellaneous additions."
		],
		cover: "images/works/riiarranged.png",
		music: "main",
		link: "http://wmra.kappabox.live/"
	},
	{
		title: "TMP2: The Suncracker0 Mod",
		by: "RainbowKappa, Drago2143",
		tags: ["Jackbox Modification"],
		text: [
			"A normal, everyday, just chatting stream goes off the rails when two viewers kidnap Suncracker0 and his chat! Answer Suncracker0 and Internet-centric Trivia as you try to survive once again in this modded take of Trivia Murder Party 2!",
			"A Jackbox Party Pack 6 modification based around Suncracker0's Community."
		],
		cover: "images/works/TMP2Suncracker0.png",
		video: "video/sunmod.mp4",
		music: "sun",
		link: "http://triviasunparty.kappabox.live/"
	},
	{
		title: "BoyKisserang",
		by: "RainbowKappa",
		tags: ["Jackbox Modification"],
		text: [
			"You get a invite to a all new reality television show for fame and prizes! ... there's only one catch, It's April Fools and you're forced to go undercover as a boykisser... you hopefully don't have to kiss others in this modified version of Roomerang.",
			"A modification of Jackbox Games' Roomerang, made as an April Fools joke with the unofficial Jackbox Games Community Discord in mind."
		],
		cover: "images/works/boykisserang.png",
		video: "video/boykisserang.mp4",
		from: 5,
		music: "kisser",
		link: "http://boykisserang.kappabox.live/"
	},
	{
		title: "Bandy Points",
		by: "RainbowKappa",
		tags: ["Jackbox Modification"],
		text: [
			"Greetings from Bandy Co! Talk through a modified version of Talking Points featuring the comedy from the clone himself, Bandrew! Manage to persuade your friends of your totally Bandy Co. approved talking skills!",
			"A modification of Jackbox Games' Talking Points, inspired by the lore surrounding Bandrew and the CNR Team Development Community."
		],
		cover: "images/works/bandypoints.png",
		video: "video/bandypoints.mp4",
		music: "bandy",
		link: "http://bandypoints.kappabox.live/"
	}
];

// The download pages (public/latest_*.html), by project title. Everything else on
// them, like the versions, comes from the Versions page in the credits below.
//
//   file    what gets downloaded, after a few seconds
//   more    a line under the download button
//   music   which song plays, the name shown for it, and who made it
//   video   what the background video is
//   teams   which lists from the Credits page to name
var downloads = {
	"Trivia Beta64 Party": {
		file: "https://github.com/rainbowkappamc/jackboxbeta64/releases/latest/download/TriviaBetaParty.zip",
		more: "Listen to the soundtrack on [KHInsider](https://downloads.khinsider.com/game-soundtracks/album/trivia-beta-party-2023)",
		music: { file: "bgm/scottboatoriginal.mp3", name: "I Got Banned From Scott Boat (Cashspoon Mix)", by: "[Cashspoon](https://indreams.me/ConeCapitalist)" },
		video: "Trivia Beta Party, V5 Release Trailer + Download",
		teams: ["CNR Team Members", "KappaBox LIVE Mod Contributors"]
	},
	"Scott Boat": {
		file: "https://github.com/rainbowkappamc/jackboxbeta64/releases/latest/download/ScottBoat-v2.zip",
		more: "Listen to the soundtrack on [KHInsider](https://downloads.khinsider.com/game-soundtracks/album/trivia-beta-party-2023)",
		music: { file: "bgm/whistleboatmix.mp3", name: "I Got Banned From Scott Boat (Whistle Mix)", by: "[RainbowKappa](https://www.youtube.com/@RainbowKappa)" },
		video: "Scott Boat, Playtest Session - 7/2/2023",
		teams: ["CNR Team Members", "KappaBox LIVE Mod Contributors"]
	},
	"TMP2: The Suncracker0 Mod": {
		file: "https://github.com/rainbowkappamc/TMP2SuncrackerMod/releases/latest/download/JackboxSunModOneYearAnniversaryUpdate.zip",
		more: "Watch Suncracker0 on [Twitch](https://www.twitch.tv/sunsoldout)",
		music: { file: "bgm/sunworld.mp3", name: "What a Wonderful World (Cover)", by: "[Suncracker0](https://www.twitch.tv/sunsoldout)" },
		teams: ["Suncracker0 Jackbox Mod Contributors"]
	},
	"BoyKisserang": {
		file: "https://github.com/rainbowkappamc/Roomerang_AprilFoolsMod/releases/download/AprilFools/RoomerangModOfBoyKissingAndSuffering.zip",
		more: "Listen to the [BoyKisserang Soundtrack](https://www.youtube.com/playlist?list=PLlX1VfsC0Azy-78JJgKw4VXpglxsvaEGt)",
		music: { file: "bgm/boykisserang_hqmix1.mp3", name: "Opening Theme / BoyKisserang", by: "[RainbowKappa](https://www.youtube.com/@RainbowKappa), [SilvaGunner](https://youtu.be/0lAbnwiHjUA)" },
		video: "BoyKisserang, Testing Footage 9/19/2024"
	},
	"Bandy Points": {
		file: "https://github.com/rainbowkappamc/Bandy-Points/releases/latest/download/BandyPoints.zip",
		more: "Listen to the [Bandy Points Soundtrack](https://www.youtube.com/playlist?list=PLlX1VfsC0Azw5rJA57aqsDwtKNhGIuI1O)",
		music: { file: "bgm/bandypointsawardsmix.mp3", name: "Awards Mix / Bandy Points", by: "Bandy Points Soundtrack" },
		video: "Bandy Points, Testing Footage 9/1/2024",
		teams: ["CNR Team Members", "KappaBox LIVE Mod Contributors"]
	}
};

// What the error page (404.html) can recommend. It takes the one with a word
// closest to the address that was typed, or the first one when nothing is close.
var places = [
	{ name: "KappaBox.LIVE",             link: "index.html",                       words: ["index", "home", "works", "credits"] },
	{ name: "News",                      link: "news/",                            words: ["news"] },
	{ name: "Legal",                     link: "legal/",                           words: ["legal", "copyright", "terms"] },
	{ name: "Shift RPG",                 link: "public/shiftrpg/",                 words: ["shiftrpg", "shift"] },
	{ name: "Trivia Beta64 Party",       link: "public/latest_beta64.html",        words: ["beta64", "trivia", "triviabetaparty"] },
	{ name: "Scott Boat",                link: "public/latest_scottboat.html",     words: ["scottboat", "scott"] },
	{ name: "TMP2: The Suncracker0 Mod", link: "public/latest_tmp2sun.html",       words: ["tmp2sun", "tmp2", "suncracker0", "triviasunparty"] },
	{ name: "BoyKisserang",              link: "public/latest_boykisserang.html",  words: ["boykisserang", "boykisser"] },
	{ name: "Bandy Points",              link: "public/latest_bandypoints.html",   words: ["bandypoints", "bandy"] },
	{ name: "Suncracker0 Drawn",         link: "public/latest_sundrawn.html",      words: ["sundrawn"] }
];

// Bottom left of the title screen and the About page
var copyright = "[(C) 2016-2027 KappaBox LIVE Relative Modding Group](https://www.igdb.com/companies/kappabox-live/)";

// Year, month, day. {age} on the About page is worked out from this.
var birthday = [2001, 9, 9];

// The credits pages, in order. The arrows go through them and loop around.
// To add a page, copy the whole { title: ..., lists: [ ... ] } block below,
// put it after this one with a comma in between, and change what's in it.
//
//   wide   makes a list twice as wide (four normal ones fit across)
//   link   optional, makes the name clickable
//   by     for songs and videos: who made it
//   text   lines of writing instead of people; [words](address) makes a link
var credits = [
	{ title: "Credits", lists: [
			{ title: "CNR Team Members", people: [
				{ name: "Cashspoon", link: "https://www.twitch.tv/Cashspoon" },
				{ name: "RainbowKappa", link: "https://www.twitch.tv/RainbowKappaTTV" },
				{ name: "SuperMarioBrosFan116", link: "https://www.twitch.tv/SuperMarioBrosFan116" },
				{ name: "ScottNoLastName" }
			] },
			{ title: "KappaBox LIVE Mod Contributors", people: [
				{ name: "RainbowKappa", link: "https://www.twitch.tv/RainbowKappaTTV" },
				{ name: "Cashspoon", link: "https://www.twitch.tv/Cashspoon" },
				{ name: "SuperMarioBrosFan116", link: "https://www.twitch.tv/SuperMarioBrosFan116" },
				{ name: "ScottNoLastName" },
				{ name: "Megazeroex3" },
				{ name: "Memeguuy" },
				{ name: "Chips McGee" },
				{ name: "JJDB210", link: "https://www.twitch.tv/JJDB210" },
				{ name: "HexenHell", link: "https://www.twitch.tv/hexenhell" },
				{ name: "Drago2143", link: "https://drago2143.neocities.org/" }
			] },
			{ title: "Wii Music Rii-Arranged Team", people: [
				{ name: "CheckerTheJester" },
				{ name: "RainbowKappa", link: "https://www.twitch.tv/RainbowKappaTTV" },
				{ name: "Benjamin Halko", link: "https://www.youtube.com/c/benjaminhalko" },
				{ name: "Kozakura" },
				{ name: "LibraGames" },
				{ name: "Gavin Krolczyk" }
			] },
			{ title: "Suncracker0 Jackbox Mod Contributors", people: [
				{ name: "RainbowKappa", link: "https://www.twitch.tv/RainbowKappaTTV" },
				{ name: "Drago2143", link: "https://drago2143.neocities.org/" },
				{ name: "OfficialNoah21", link: "https://twitch.tv/officialnoah21" }
			] },
			{ title: "Background Music", wide: true, people: [
				{ name: "Luigi's Mansion Zone", by: "SuperMarioBrosFan116" },
				{ name: "I Got Banned From Scott Boat (Whistle Mix)", by: "RainbowKappa" },
				{ name: "What a Wonderful World (Cover)", by: "Suncracker0" },
				{ name: "BoyKisserang Opening Theme", by: "RainbowKappa, SilvaGunner" },
				{ name: "Awards Mix", by: "Bandy Points Soundtrack" }
			] },
			{ title: "Background Video", wide: true, people: [
				{ name: "Trivia Beta Party, V5 Release Trailer", by: "RainbowKappa" },
				{ name: "Scott Boat, Playtest Session", by: "RainbowKappa" },
				{ name: "BoyKisserang, Testing Footage", by: "RainbowKappa" },
				{ name: "Bandy Points, Testing Footage", by: "RainbowKappa" }
			] }
	] },

	// Every project's versions, newest first. In by, release, text and types,
	// [words](address) makes a link. number is optional.
	{ title: "Versions", entries: [
		{
			title: "Trivia Beta64 Party", link: "http://triviabetaparty.kappabox.live/",
			by: "[RainbowKappa](https://www.youtube.com/@RainbowKappa), [CNR Team](https://www.twitch.tv/cashspoon)",
			release: "Final release: [7/27/2023](https://youtu.be/av9JxhlmNaE?t=3577)",
			versions: [
				{ number: "5.0", name: "CNR Team Presents: Trivia Beta64 Party", date: "7/27/2023", link: "https://youtu.be/av9JxhlmNaE?t=3575" },
				{ number: "4.0", name: "Beta64's Holiday Special Update", date: "12/22/2022", link: "https://youtu.be/xpX7xbFR_xQ?t=3744" },
				{ number: "3.3", name: "Big Balls Update", date: "6/30/2022", link: "https://youtu.be/t8VGAk7Q4WM?t=2449" },
				{ number: "2.6", name: "December 2021 QOL Update", date: "12/14/2021", link: "https://youtu.be/0wakhd3KfRo?t=4585" },
				{ number: "2.1", name: "Christmas 2021", date: "12/1/2021", link: "https://youtu.be/xPwCf7G-4zs?t=6549" },
				{ number: "1.0", name: "Initial Version", date: "11/17/2021", link: "https://youtu.be/xiOI4eGG6k4?t=6438" }
			],
			text: [
				"It's the first ever Betacon convention, a gaming convention for the famous content creator Beta64! However, the convention turns quickly into a quirky murder game, featuring a number of community members, you'll need to answer community-centric trivia to have a chance of surviving the hands of a new yet oddly familiar host!",
				"A Modification of [Jackbox Games' Trivia Murder Party 2](https://www.jackboxgames.com/games/trivia-murder-party-2) - Inspired by the lore and community of Beta64, featuring overhauled voiceovers, music, trivia, and graphics."
			],
			types: "[Beta64 Fan Project](https://beta64.tv), [Jackbox Modification](https://jackboxgames.com), [KappaBox LIVE](http://legacy.kappabox.live)"
		},
		{
			title: "Scott Boat", link: "http://scottboat.kappabox.live/",
			by: "[RainbowKappa](https://www.youtube.com/@RainbowKappa), [CNR Team](https://www.twitch.tv/cashspoon)",
			release: "Final release: [7/27/2023](https://youtu.be/av9JxhlmNaE?t=3577)",
			versions: [
				{ number: "2.0", name: "Scott Boat V2", date: "7/27/2023", link: "https://youtu.be/av9JxhlmNaE?t=3577" },
				{ number: "1.0", name: "Initial Version", date: "12/14/2021", link: "https://youtu.be/0wakhd3KfRo?t=7005" }
			],
			text: [
				"Hey All, Scott Here! In this modded version of Joke Boat, you and the crew will perform quick-witted comedy, as your luncheon at a local Bojangles turns into comedic chaos.",
				"A Modification of [Jackbox Games' Joke Boat](https://www.jackboxgames.com/games/joke-boat) for the [Beta64](https://beta64.tv) Community. Also References The [Scott The Woz](https://www.youtube.com/c/scottthewoz) Community."
			],
			types: "[Beta64 Fan Project](https://beta64.tv), [Jackbox Modification](https://jackboxgames.com), [KappaBox LIVE](http://legacy.kappabox.live)"
		},
		{
			title: "Beta64 Goes On Wipeout", link: "http://bgowo.kappabox.live/",
			by: "[CNR Team](https://www.twitch.tv/cashspoon)",
			release: "Prototype release: [6/1/2022](https://youtu.be/Qo9c4gJcPrA)",
			versions: [
				{ name: "Beta64 goes on Wipeout", date: "6/1/2022", link: "https://youtu.be/Qo9c4gJcPrA" },
				{ name: "Beta64 goes to Costco", date: "4/1/2021", link: "https://youtu.be/Km4urrMXjh0?t=6557" },
				{ name: "Beta64's Cheese Nips Rescue 2", date: "12/21/2020", link: "https://www.youtube.com/watch?v=ENEqT--z7b4" },
				{ name: "Beta64's Cheese Nips Rescue", date: "5/25/2020", link: "https://www.youtube.com/watch?v=edhLa8v8ySY" }
			],
			text: [
				"An ordinary dinner party spirals out of control into TV's number one family friendly game show. Oh and a court case.",
				"The Second Prototype for Cheese Nips Rescue 3, The Third and In-Development Entry of A Beta64 Fangame Series For [Dreams on Playstation 4 and 5 Systems](https://www.playstation.com/en-us/games/dreams/).",
				"Also Debuted CNR Team With [Cashspoon](https://indreams.me/ConeCapitalist) and [RainbowKappa](https://indreams.me/rainbowkappattv)."
			],
			types: "[Beta64 Fan Project](https://beta64.tv), [Cheese Nips Rescue](https://emcot.world/Cheese_Nips_Rescue)"
		},
		{
			title: "Wii Music: Rii-Arranged", link: "http://wmra.kappabox.live/",
			by: "[Wii Music Rii-Arranged Team](http://wmra.kappabox.live/)",
			release: "1.0 release: [4/2/2024](https://youtu.be/Wlpoy715AEU)",
			versions: [
				{ name: "Wii Music: Rii-Arranged - 1.0 Release", date: "4/2/2024", link: "https://youtu.be/Wlpoy715AEU" },
				{ name: "Wii Music: Rii-Arranged - Beta64 Demo Build", date: "9/2/2022", link: "https://youtu.be/XLxTNzZI7WY?si=eOc8noqBqoD9TTfB" },
				{ name: "Melodii : A Wii Music Mod - A Beta64 Mod Showcase Build", date: "8/12/2021", link: "https://youtu.be/vRSo48daZg4?t=2793" },
				{ name: "Melodii : A Wii Music Mod - Demo", date: "5/23/2021", link: "https://www.youtube.com/watch?v=edhLa8v8ySY" }
			],
			text: [
				"Wii Music: Rii-Arranged is a Wii Music Modification for the 2008 Wii Game \"Wii Music\", This mod adds new songs, new tutes, and new ways to jam out alone or with friends! Wii Music is back and better than it ever was!",
				"A Modification of the 2008 Wii Game, [Wii Music](https://en.wikipedia.org/wiki/Wii_Music), designed to add new content such as music and other miscellaneous additions."
			],
			types: "[Wii Music Modification](https://en.wikipedia.org/wiki/Wii_Music)"
		},
		{
			title: "TMP2: The Suncracker0 Mod", link: "http://triviasunparty.kappabox.live/",
			by: "[RainbowKappa](https://www.youtube.com/@RainbowKappa), [Drago2143](https://www.youtube.com/channel/UC3Hn_HgWwfCX5nsUNtC8ltg)",
			release: "Final release: [10/17/2022](https://github.com/rainbowkappamc/TMP2SuncrackerMod/releases/tag/v6)",
			versions: [
				{ number: "6.0", name: "One Year Anniversary Update", date: "10/17/2022", link: "https://github.com/rainbowkappamc/TMP2SuncrackerMod/releases/tag/v6" },
				{ number: "5.0", name: "Summer 2022 Update", date: "6/17/2022", link: "https://github.com/rainbowkappamc/TMP2SuncrackerMod/releases/tag/v5.00" },
				{ number: "4.0", name: "Spring 2022 Update", date: "3/30/2022", link: "https://github.com/rainbowkappamc/TMP2SuncrackerMod/releases/tag/v4.2069" },
				{ number: "3.0", name: "January 2022 Update", date: "1/27/2022", link: "https://github.com/rainbowkappamc/TMP2SuncrackerMod/releases/tag/v3" },
				{ number: "2.0", name: "Christmas 2021 Update", date: "12/16/2021", link: "https://github.com/rainbowkappamc/TMP2SuncrackerMod/releases/tag/2.0" },
				{ number: "1.15", name: "Thanksgiving 2021 Update", date: "11/22/2021", link: "https://github.com/rainbowkappamc/TMP2SuncrackerMod/releases/tag/v1.15" },
				{ number: "0.15", name: "Initial Version", date: "10/12/2021", link: "https://github.com/rainbowkappamc/TMP2SuncrackerMod/releases/tag/v0.15" }
			],
			text: [
				"A normal, everyday, just chatting stream goes off the rails when two viewers kidnap [Suncracker0 and his chat](https://www.twitch.tv/sunsoldout)! Answer Suncracker0 and Internet-centric Trivia as you try to survive once again in this modded take of [Trivia Murder Party 2](https://www.jackboxgames.com/games/trivia-murder-party-2)!",
				"A Jackbox Party Pack 6 Modification for [Trivia Murder Party 2](https://www.jackboxgames.com/games/trivia-murder-party-2) based around [Suncracker0's Community](https://www.twitch.tv/suncracker0)."
			],
			types: "[Suncracker0 Fan Project](https://www.twitch.tv/suncracker0), [Jackbox Modification](https://jackboxgames.com)"
		},
		{
			title: "BoyKisserang", link: "http://boykisserang.kappabox.live/",
			by: "[RainbowKappa](https://www.youtube.com/@RainbowKappa)",
			release: "1.0 release: [3/11/2024](http://boykisserang.kappabox.live/)",
			versions: [
				{ number: "1.0", name: "BoyKisserang Initial Version", date: "3/11/2024", link: "http://boykisserang.kappabox.live/" }
			],
			text: [
				"You get a invite to a all new reality television show for fame and prizes! ... there's only one catch, It's April Fools and you're forced to go undercover as a boykisser... you hopefully don't have to kiss others in this modified version of Roomerang originally made for April Fools 2024.",
				"A Modification of [Jackbox Games' Roomerang](https://www.jackboxgames.com/games/roomerang) - a April Fools joke mod experience originally designed for the unofficial Jackbox Games Community Discord in mind."
			],
			types: "[Jackbox Modification](https://jackboxgames.com), [KappaBox LIVE](http://legacy.kappabox.live)"
		},
		{
			title: "Bandy Points", link: "http://bandypoints.kappabox.live/",
			by: "[RainbowKappa](https://www.youtube.com/@RainbowKappa)",
			release: "1.0 release: [8/31/2024](http://bandypoints.kappabox.live/)",
			versions: [
				{ number: "1.0", name: "Bandy Points Initial Version", date: "8/31/2024", link: "http://bandypoints.kappabox.live/" }
			],
			text: [
				"Greetings from Bandy Co! Talk through a modified version of Talking Points featuring the comedy from the clone himself, Bandrew! Designed with Bandrew from The Cheese Nips Rescue Games and The Lore and Humors of CNR Team in mind, Manage to persuade your friends of your totally Bandy Co. approved talking skills!",
				"A Modification of [Jackbox Games' Talking Points](https://www.jackboxgames.com/games/talking-points) - Inspired and Designed for the lore surrounding Bandrew and The CNR Team Development Community."
			],
			types: "[Jackbox Modification](https://jackboxgames.com), [KappaBox LIVE](http://legacy.kappabox.live)"
		}
	] },

	// {updated} is replaced with what's in updated.txt, {age} with the age today
	{ title: "About", bottom: true, lists: [
		{ title: "RainbowKappa", wide: true, text: [
			"Hello! I'm a {age} year old person who mods really obscure games.",
			"Check the main menu for the projects I've done and am potentially working on!"
		] },
		{ title: "Social Media", wide: true, text: [
			"X - [RainbowKap](https://x.com/RainbowKap)",
			"Twitch - [rainbowkappattv](https://www.twitch.tv/rainbowkappattv)",
			"YouTube - [@RainbowKappa](https://www.youtube.com/@RainbowKappa)",
			"Bluesky - [kappabox.live](https://bsky.app/profile/kappabox.live)",
			"Discord - RainbowKappa"
		] },
		{ title: "Site", wide: true, text: [
			"Last Updated: {updated}"
		] }
	] }
];

// The buttons on the title screen, two in a row.
//
//   opens   "works" for the main menu, or one of the sections below
//   link    or an address to go to instead (legal/ is the page in legal/index.html, news/ in news/index.html)
var titleMenu = [
	{ name: "WORKS",   opens: "works" },
	{ name: "LEGAL",   link: "legal/" },
	{ name: "NEWS",    link: "news/" },
	{ name: "FEATURE", link: "404.html" }   // for now
];

// The news page (news/index.html), newest first. Each one can have:
//
//   title, date and text (lines of writing; [words](address) makes a link)
//   image   a picture, from public/asset/ like the covers
//   video   or a video (with from: the second to start at)
//   link    makes the title clickable
//   wide    makes it twice as wide (four normal ones fit across)
//
//	{ title: "Something new", date: "1/1/2027", wide: true,
//	  image: "images/news/something.png", text: ["What happened."] }
var news = [
];

// The pages that open inside the menu, like the credits pages further down: a
// list of pages, each with lists. A list can have everything news can.
var sections = {
};

// The characters around the logo on the title screen, in the order they come in.
//
//   x, y   where the middle of the picture goes, on a 1280 x 720 screen
//   size   how wide it is there
//   turn   degrees, clockwise
//   flip   mirrors it (optional)
//   from   the side it slides in from: left, right, top or bottom
var titleCharacters = [
	{ image: "images/title/Beta64Host_ScottBoat.png",    x: 245,  y: 346.5, size: 137, turn: -16,  from: "left", flip: true },
	{ image: "images/title/Beta64Stare_KappaBox.png",    x: 1036, y: 126,   size: 52,  turn: -11,  from: "right" },
	{ image: "images/title/ChibiRobo_ScottBoat.png",     x: 278,  y: 204,   size: 52,  turn: -36,  from: "left" },
	{ image: "images/title/Carl_TriviaBetaParty.png",    x: 1015, y: 376.5, size: 34,  turn: 79,   from: "right" },
	{ image: "images/title/Kirb_TriviaBetaParty.png",    x: 479,  y: 212.5, size: 26,  turn: 135,  from: "top" },
	{ image: "images/title/JJDB210_TriviaBetaParty.png", x: 927,  y: 196,   size: 32,  turn: -25,  from: "right" },
	{ image: "images/title/Ballsy_TriviaBetaParty.png",  x: 668,  y: 347,   size: 35,  turn: -110, from: "bottom" },
	{ image: "images/title/Beta64_TriviaBetaParty.png",  x: 696,  y: 232.5, size: 38,  turn: 0,    from: "top" }
];
