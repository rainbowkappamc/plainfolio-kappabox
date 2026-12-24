// Load the lit star early so the first hover is instant.
var litStar = new Image();
litStar.src = "images/menu_on.gif";

function lightUp(name) {
	document.images[name].src = "images/menu_on.gif";
}

function lightOff(name) {
	document.images[name].src = "images/menu.gif";
}

// Home page text menu: change one image by its name.
function swapImage(name, file) {
	document.images[name].src = "images/" + languageFile(file);
}
