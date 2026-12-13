try {
  const theme = localStorage.getItem('product-knowledge-theme') ?? localStorage.getItem('kaj-site-theme')
  if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme
} catch {
  // The color scheme follows the system when storage is unavailable.
}
