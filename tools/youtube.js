// youtube.js - gets the latest videos of every YouTube channel in news/news.json
// and saves them as articles for the news page. GitHub runs it a few times a day
// (.github/workflows/pages.yml), not the site.
//
// Without a key it reads YouTube's public feeds. Those are often down for days, so
// a key for the official API is better. It's free: make one at
// console.cloud.google.com with "YouTube Data API v3" turned on, and add it to the
// repo under Settings > Secrets and variables > Actions > Secrets, named
// YOUTUBE_API_KEY. Never put it in a file.
//
// With the key it also knows when a premiere or a planned stream starts. The feeds
// don't say, so there those look like any other video.
//
// When neither answers, it keeps the videos the site already has. Only videos:
// YouTube doesn't give out a channel's written posts.
//
//   node tools/youtube.js news/news.json news/youtube.json

const fs = require("fs");
const [, , from, to] = process.argv;
const { YOUTUBE_API_KEY: key, SITE: site } = process.env;
const API = process.env.YOUTUBE_API || "https://www.googleapis.com/youtube/v3/";
const FEED = process.env.YOUTUBE_FEED || "https://www.youtube.com/feeds/videos.xml";
const MOST = 15;

function article(id, title, time) {
	const day = new Date(time);
	return {
		id, title,
		added: day.toLocaleDateString("en-CA", { timeZone: "America/Chicago" }).split("-").map(Number),
		time: +day,
		image: "https://i.ytimg.com/vi/" + id + "/mqdefault.jpg",
		link: "https://www.youtube.com/watch?v=" + id
	};
}

async function get(address, what) {
	const answer = await fetch(address, { cache: "no-store" });
	if (!answer.ok) throw new Error(what + " answered " + answer.status);
	return answer;
}

async function fromApi(channel) {
	if (!key) throw new Error("no key for the API");
	// Every channel's uploads are a playlist with the same id, but UU for UC
	const address = API + "playlistItems?" + new URLSearchParams({ part: "snippet,contentDetails,status", maxResults: MOST, playlistId: "UU" + channel.slice(2), key });
	const answer = await (await get(address, "the API")).json();
	const shown = answer.items.filter((one) => one.contentDetails.videoPublishedAt && one.status.privacyStatus == "public");
	if (!shown.length) return [];

	// Which of them start, or started, at a set time
	const more = await (await get(API + "videos?" + new URLSearchParams({ part: "snippet,status,liveStreamingDetails", id: shown.map((one) => one.contentDetails.videoId).join(","), key }), "the API")).json();
	const details = Object.fromEntries(more.items.map((one) => [one.id, one]));

	return shown.map((one) => {
		const id = one.contentDetails.videoId, video = details[id] || {}, live = video.liveStreamingDetails || {};
		const made = article(id, one.snippet.title, live.actualStartTime || one.contentDetails.videoPublishedAt);
		if (live.scheduledStartTime && !live.actualStartTime && video.snippet.liveBroadcastContent == "upcoming") {
			made.starts = +new Date(live.scheduledStartTime);
			// A premiere is a finished video, a stream has nothing uploaded yet
			made.premiere = video.status.uploadStatus == "processed";
		}
		return made;
	});
}

const plain = (text) => text.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, "&");

async function fromFeed(channel) {
	const text = await (await get(FEED + "?channel_id=" + channel, "the feed")).text();
	return text.split("<entry>").slice(1, MOST + 1).map((entry) => {
		const part = (tag) => (entry.match(new RegExp("<" + tag + ">([^<]*)<")) || [])[1] || "";
		return article(part("yt:videoId"), plain(part("title")), part("published"));
	});
}

(async () => {
	const channels = [...new Set(JSON.parse(fs.readFileSync(from, "utf8")).map((one) => one.youtube).filter(Boolean))];
	let old = {};
	try { old = await (await get(site + "news/youtube.json", "the site")).json(); } catch {}

	const found = {};
	for (const channel of channels) {
		for (const way of [fromApi, fromFeed]) {
			try { found[channel] = await way(channel); break; } catch (error) { console.log(channel + ": " + error.message); }
		}
		if (!found[channel] && old[channel]) found[channel] = old[channel];
		console.log(channel + ": " + (found[channel] ? found[channel].length + " videos" : "nothing"));
	}
	if (Object.keys(found).length) fs.writeFileSync(to, JSON.stringify(found, null, "\t"));
})();
