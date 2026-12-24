// Ouvre le site dans la langue du navigateur, qui suit en général celle du système : français, sinon anglais (comme l'appli).
// Les moteurs de recherche ne sont pas redirigés.
const voulue = navigator.language.toLowerCase().startsWith("fr") ? "fr" : "en";
if (voulue !== document.documentElement.lang && !/bot|crawl|spider/i.test(navigator.userAgent)) {
  const page = location.pathname.split("/").pop();
  const autre = { "nouveautes.html": "changelog.html", "changelog.html": "nouveautes.html" }[page] || page;
  location.replace((voulue === "en" ? "en/" : "../") + autre + location.search + location.hash);
}
