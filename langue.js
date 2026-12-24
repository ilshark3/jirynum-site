// Ouvre le site dans la langue du navigateur, qui suit en général celle du système : français, sinon anglais (comme l'appli).
// Le lien de langue ne vaut que pour la visite en cours. Les moteurs de recherche ne sont pas redirigés.
try {
  const voulue = sessionStorage.langue || (navigator.language.toLowerCase().startsWith("fr") ? "fr" : "en");
  if (voulue !== document.documentElement.lang && !/bot|crawl|spider/i.test(navigator.userAgent)) {
    const page = location.pathname.split("/").pop();
    const autre = { "nouveautes.html": "changelog.html", "changelog.html": "nouveautes.html" }[page] || page;
    location.replace((voulue === "en" ? "en/" : "../") + autre + location.search + location.hash);
  }
} catch {}
