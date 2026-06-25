function isDaytime() {
  const hour = new Date().getHours();
  // Approximate daylight window; good enough without geolocation/sunset API.
  return hour >= 7 && hour < 20;
}

export function applyTheme() {
  const theme = isDaytime() ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', theme);
  return theme;
}

export function watchTheme() {
  applyTheme();
  const interval = setInterval(applyTheme, 5 * 60 * 1000);
  return () => clearInterval(interval);
}
