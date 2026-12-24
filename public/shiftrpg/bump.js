// bump.js - the "Bump Up Our Project!" box, the bar and the error screen.
// Uses "language" from main.js. The counting itself is done by server/server.js.

var BAR_FULL = 10000;   // sign-ups needed to fill the bar once

var bumpWords = {
	en: {
		count: "{n} people expressed interested in the project",
		offline: "The counter is offline right now.",
		name: "...as name",
		title: "ERROR!",
		reload: "Reload",
		errors: {
			name: "You can't use that name!",
			empty: "Type a name first!",
			long: "That name is too long!",
			server: "Couldn't reach the sign-up server!",
			wait: "You already signed!<br>Last time: {last}<br>You can sign again in<br>{left}."
		},
		left: "{h} hours, {m} minutes and {s} seconds"
	},
	jp: {
		count: "{n}人がこのプロジェクトに興味を示しました",
		offline: "カウンターは現在オフラインです。",
		name: "…お名前",
		title: "エラー！",
		reload: "再読み込み",
		errors: {
			name: "その名前は使えません！",
			empty: "先に名前を入力してください！",
			long: "名前が長すぎます！",
			server: "サーバーに接続できませんでした！",
			wait: "すでに署名済みです！<br>前回：{last}<br>次に署名できるまで：{left}"
		},
		left: "{h}時間{m}分{s}秒"
	}
};
var words = bumpWords[language];

function ask(method, data, done) {
	var request = new XMLHttpRequest();
	request.onreadystatechange = function () {
		var reply;
		if (request.readyState != 4) return;
		try { reply = JSON.parse(request.responseText); } catch (e) {}
		if (!reply || (typeof reply.count != "number" && !words.errors[reply.error])) reply = { error: "server" };
		done(reply);
	};
	try {
		request.open(method, "bump", true);
		if (data) request.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
		request.send(data);
	} catch (e) { done({ error: "server" }); }
}

function showCount(count) {
	// 10000 shows a full bar, 10001 starts the next one.
	var filled = (count > 0 && count % BAR_FULL == 0) ? BAR_FULL : count % BAR_FULL;
	document.getElementById("bump_count").innerHTML = words.count.replace("{n}", count);
	document.getElementById("bump_fill").style.width = (filled / BAR_FULL * 100) + "%";
}

function timeLeft(ms) {
	var s = Math.ceil(ms / 1000);
	return words.left.replace("{h}", Math.floor(s / 3600)).replace("{m}", Math.floor(s / 60) % 60).replace("{s}", s % 60);
}

function showError(reply) {
	var text = words.errors[reply.error];
	if (reply.error == "wait") {
		text = text.replace("{last}", new Date(reply.last).toLocaleString(language == "jp" ? "ja-JP" : "en-US"));
		text = text.replace("{left}", timeLeft(reply.left));
	}
	document.getElementById("error_title").innerHTML = words.title;
	document.getElementById("error_text").innerHTML = text;
	document.getElementById("error_reload").value = words.reload;
	document.getElementById("error_screen").style.display = "block";
	document.getElementById("error_reload").focus();
}

function signUp() {
	var box = document.getElementById("bump_name");
	var button = document.getElementById("bump_sign");
	button.disabled = true;
	ask("POST", "name=" + encodeURIComponent(box.value), function (reply) {
		button.disabled = false;
		if (reply.error) return showError(reply);
		box.value = "";
		showCount(reply.count);
	});
	return false;   // stops the form from leaving the page
}

document.getElementById("bump_name").placeholder = words.name;
ask("GET", null, function (reply) {
	if (reply.error) document.getElementById("bump_count").innerHTML = words.offline;
	else showCount(reply.count);
});
