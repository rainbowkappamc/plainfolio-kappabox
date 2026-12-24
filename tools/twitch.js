// twitch.js - gets the past streams, and the next planned one, of every Twitch
// channel in news/news.json and saves them as articles for the news page. GitHub
// runs it a few times a day (.github/workflows/pages.yml), not the site.
//
// "Live now" doesn't need this: the news page checks that by itself.
//
// It's off until the repo has a key. It's free: register an application at
// dev.twitch.tv/console, and add these to the repo under Settings > Secrets and
// variables > Actions > Secrets. Never put them in a file.
//
//   TWITCH_CLIENT_ID
//   TWITCH_CLIENT_SECRET
//
// Past streams only exist if "Store past broadcasts" is on in Twitch's settings.
//
//   node tools/twitch.js news/news.json news/twitch.json

const fs = require("fs");
const [, , from, to] = process.argv;
const { TWITCH_CLIENT_ID: client, TWITCH_CLIENT_SECRET: secret, SITE: site } = process.env;
const API = process.env.TWITCH_API || "https://api.twitch.tv/helix/";
const LOGIN = process.env.TWITCH_LOGIN || "https://id.twitch.tv/oauth2/token";
const DAYS = 14, MOST = 15;
let token;

const dayOf = (time) => new Date(time).toLocaleDateString("en-CA", { timeZone: "America/Chicago" }).split("-").map(Number);

async function login() {
	const answer = await fetch(LOGIN, { method: "POST", body: new URLSearchParams({ client_id: client, client_secret: secret, grant_type: "client_credentials" }) });
	if (!answer.ok) throw new Error("the login answered " + answer.status);
	token = (await answer.json()).access_token;
}

async function ask(path) {
	const answer = await fetch(API + path, { headers: { Authorization: "Bearer " + token, "Client-Id": client } });
	if (!answer.ok) throw new Error("Twitch answered " + answer.status);
	return (await answer.json()).data;
}

async function latest(channel) {
	const [user] = await ask("users?login=" + encodeURIComponent(channel));
	if (!user) throw new Error("no such channel");

	const past = (await ask("videos?type=archive&first=" + MOST + "&user_id=" + user.id))
		.filter((one) => one.viewable == "public" && one.thumbnail_url && !one.thumbnail_url.includes("404_processing"))   // no picture yet: still running
		.map((one) => ({
			id: one.id, title: one.title, added: dayOf(one.created_at), time: +new Date(one.created_at),
			image: one.thumbnail_url.replace("%{width}", 440).replace("%{height}", 248), link: one.url
		}));

	// Twitch answers with an error when a channel has no schedule
	const plan = ((await ask("schedule?first=5&broadcaster_id=" + user.id).catch(() => ({}))).segments || [])
		.filter((one) => !one.canceled_until && new Date(one.start_time) > Date.now() && new Date(one.start_time) < Date.now() + DAYS * 24 * 60 * 60 * 1000)
		.slice(0, 1)
		.map((one) => ({
			id: "plan-" + one.start_time.replace(/\D/g, ""), title: one.title || (one.category && one.category.name) || user.display_name + " on Twitch",
			added: dayOf(Date.now()), starts: +new Date(one.start_time), image: user.profile_image_url, link: "https://www.twitch.tv/" + user.login
		}));

	return plan.concat(past);
}

(async () => {
	if (!client || !secret) return console.log("No key for Twitch, so only the live check works.");
	const channels = [...new Set(JSON.parse(fs.readFileSync(from, "utf8")).map((one) => one.twitch && one.twitch.toLowerCase()).filter(Boolean))];
	let old = {};
	try { old = await (await fetch(site + "news/twitch.json", { cache: "no-store" })).json(); } catch {}
	try { await login(); } catch (error) { console.log(error.message); }

	const found = {};
	for (const channel of channels) {
		try { found[channel] = await latest(channel); } catch (error) {
			console.log(channel + ": " + error.message);
			if (old[channel]) found[channel] = old[channel];
		}
		console.log(channel + ": " + (found[channel] ? found[channel].length + " streams" : "nothing"));
	}
	if (Object.keys(found).length) fs.writeFileSync(to, JSON.stringify(found, null, "\t"));
})();
