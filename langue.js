// Pages françaises : envoie vers l'anglais si le navigateur n'est pas en français (même règle que l'appli).
// Un choix fait avec le lien de langue passe toujours avant. Les moteurs de recherche ne sont pas redirigés.
try {
  const voulue = localStorage.langue || (navigator.language.toLowerCase().startsWith("fr") ? "fr" : "en");
  if (voulue === "en" && !/bot|crawl|spider/i.test(navigator.userAgent)) {
    const page = location.pathname.split("/").pop();
    location.replace("en/" + (page === "nouveautes.html" ? "changelog.html" : page) + location.search + location.hash);
  }
} catch {}
