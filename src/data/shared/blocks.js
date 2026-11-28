// Helpers to write the video blocks of a project without repeating objects.
// They only build plain objects: the shape is documented below.
//
// TILE (one video, always clickable):
//   { kind: 'youtube',   id: 'abc123',  orientation: 'h' | 'v', cover }  -> click plays in place
//   { kind: 'drive',     id: 'fileId',  orientation: 'h' | 'v', cover }  -> click plays in place
//   { kind: 'instagram', url: 'https://...', orientation: 'v',  cover }  -> click opens the link
//   { kind: 'image',     src }                                           -> hero only, not clickable
//   { kind: 'loop',      src, poster, orientation: 'h' | 'v' }            -> muted looping mp4, not clickable
//
// ROW:   { items: [tile | stack, ...], size?: 'sm' | 'md' | 'lg' }
//        All items of a row share the same height, whatever the mix.
// STACK: { stack: [tile, tile, ...] }  tiles one above the other, as a single row item.
//
// COLUMNS: { columns: [section, section, ...] }  sections side by side (one per column), as
//          a single entry of `sections`. Each keeps its own title/description (centered).
//          On phones the columns stack, one per line. Use it for a few narrow sections
//          (e.g. three single verticals) so the page is not 3 screens tall.
//
// SECTION: { id, rows: [row, ...] }. The id is the key of its title/description
//          in the locales: <zone>.projects.items.<slug>.sections.<id>.{title,description}

const ytThumb = (id) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`
export const yt = (id, cover = ytThumb(id), orientation = 'h') => ({ kind: 'youtube', id, orientation, cover })
//export const yt = (id, cover, orientation = 'h') => ({ kind: 'youtube', id, orientation, cover })
export const drive = (id, cover, orientation = 'h') => ({ kind: 'drive', id, orientation, cover })
export const ig = (url, cover, orientation = 'v') => ({ kind: 'instagram', url, orientation, cover })
export const image = (src) => ({ kind: 'image', src })

// Looping clip (replaces the old GIFs). The poster is the .jpg with the same name next to the mp4.
//   loop('/videos/loops/cg-1.mp4')
export const loop = (src, orientation = 'h') => ({
  kind: 'loop',
  orientation,
  src,
  poster: src.replace(/\.mp4$/, '.jpg'),
})

// Numbered clips of one set, in order: loopSet('cg', 3) -> cg-1, cg-2, cg-3 (all in public/videos/loops/)
export const loopSet = (prefix, count) =>
  Array.from({ length: count }, (_, i) => loop(`/videos/loops/${prefix}-${i + 1}.mp4`))

export const stack = (...tiles) => ({ stack: tiles })
export const row = (items, size) => ({ items, size })
export const section = (id, ...rows) => ({ id, rows })
export const columns = (...sections) => ({ columns: sections })

// Splits many tiles into rows of `perRow` (last row can be shorter).
//   grid([a, b, c, d, e], 3) -> two rows: [a, b, c] and [d, e]
export function grid(tiles, perRow, size) {
  const rows = []
  for (let i = 0; i < tiles.length; i += perRow) {
    rows.push(row(tiles.slice(i, i + perRow), size))
  }
  return rows
}
