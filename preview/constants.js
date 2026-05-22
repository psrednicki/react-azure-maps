export const BOOKMARKS = {
  Warsaw: { center: [21.0122, 52.2297], zoom: 12 },
  Seattle: { center: [-122.3321, 47.6062], zoom: 11 },
  Tokyo: { center: [139.6917, 35.6895], zoom: 10 }
}

export const getEnv = (key) => {
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key]
  }
  try {
    const metaEnv = new Function('return import.meta.env')()
    if (metaEnv && metaEnv[key]) {
      return metaEnv[key]
    }
  } catch (e) {}
  return ''
}
