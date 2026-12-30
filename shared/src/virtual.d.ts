// Modules that vite.config.mjs generates from the courses (tools/site-index.mts)
declare module 'virtual:home' {
  const home: import('./site').HomeData
  export default home
}
declare module 'virtual:links' {
  const links: import('./site').LessonLinks
  export default links
}
declare module 'virtual:search-index' {
  const entries: import('./search/entry').Entry[]
  export default entries
}
