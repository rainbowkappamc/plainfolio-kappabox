// x-posts.js - gets the latest posts of an X account and saves them as articles
// for the news page. GitHub runs it (.github/workflows/pages.yml), not the site,
// so the key never ends up anywhere public.
//
// It's off until the repo has both of these, under Settings > Secrets and
// variables > Actions:
//
//   Secrets tab     X_BEARER_TOKEN   the Bearer Token from console.x.com
//   Variables tab   X_HANDLE         the account, without the @
//
// Never put the key in a file. X charges for every post read, so this asks once a
// day, for at most 10 posts from the last 14 days. Set a spending limit there too.
//
//   node tools/x-posts.js news/x.json new     asks X
//   node tools/x-posts.js news/x.json saved   keeps what the site already has

const fs = require("fs");
const [, , file, mode] = process.argv;
const { X_BEARER_TOKEN: key, X_HANDLE: handle, SITE: site } = process.env;
const API = process.env.X_API || "https://api.x.com/2/";
const DAYS = 14, MOST = 10;

async function ask(path) {
	const answer = await fetch(API + path, { headers: { Authorization: "Bearer " + key } });
	if (!answer.ok) throw new Error("X answered " + answer.status);
	return answer.json();
}

async function saved() {
	const answer = await fetch(site + "news/x.json", { cache: "no-store" });
	if (!answer.ok) throw new Error("nothing saved yet");
	return answer.json();
}

const plain = (text) => text.replace(/\s*https:\/\/t\.co\/\w+\s*$/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").trim();

async function latest() {
	const user = (await ask("users/by/username/" + encodeURIComponent(handle))).data;
	const since = new Date(Date.now() - DAYS * 24 * 60 * 60 * 1000).toISOString().replace(/\.\d+Z$/, "Z");
	const answer = await ask("users/" + user.id + "/tweets?" + new URLSearchParams({
		max_results: MOST, exclude: "retweets,replies", start_time: since,
		"tweet.fields": "created_at,attachments", expansions: "attachments.media_keys", "media.fields": "url,preview_image_url"
	}));
	const media = Object.fromEntries(((answer.includes || {}).media || []).map((one) => [one.media_key, one.url || one.preview_image_url]));

	return (answer.data || []).map((post) => {
		const day = new Date(post.created_at);
		const [year, month, date] = day.toLocaleDateString("en-CA", { timeZone: "America/Chicago" }).split("-").map(Number);
		const image = ((post.attachments || {}).media_keys || []).map((one) => media[one]).filter(Boolean)[0];
		return {
			id: post.id,
			title: plain(post.text).split("\n")[0] || "New post",
			added: [year, month, date],
			time: +day,
			...(image && { image }),
			link: "https://x.com/" + user.username + "/status/" + post.id
		};
	});
}

(async () => {
	if (!key || !handle) return console.log("No key or handle for X, so it stays off.");
	let list;
	for (const way of mode == "new" ? [latest, saved] : [saved, latest]) {
		try { list = await way(); break; } catch (error) { console.log(error.message); }
	}
	if (!Array.isArray(list)) return console.log("No posts from X this time.");
	fs.writeFileSync(file, JSON.stringify(list, null, "\t"));
	console.log(list.length + " posts from X");
})();
