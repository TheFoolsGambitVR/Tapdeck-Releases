const signal = document.querySelector('#signal')
for (const height of [8,16,22,14,32,45,22,14,32,66,89,46,31,61,24,13,21,36,59,85,100,74,45,24,49,31,16,24,40,58,34,15,9,22,42,25,12,18,9]) {
  const bar = document.createElement('i')
  bar.style.height = height + '%'
  signal.append(bar)
}
async function latest() {
  const response = await fetch('https://api.github.com/repos/TheFoolsGambitVR/Tapdeck-Releases/releases/latest', {credentials:'omit'})
  if (!response.ok) return
  const {tag_name,assets,body} = await response.json()
  const setup = assets.find(asset => asset.name === 'TapdeckSetup.exe')
  if (!setup || !/^v\d+\.\d+\.\d+$/.test(tag_name)) return
  document.querySelector('#version').textContent = ' · ' + tag_name + ' · ' + (setup.size / 1048576).toFixed(1) + ' MB'
  document.querySelector('#release').textContent = tag_name
  const notes = []
  for (const line of body.split(/\r?\n/)) {
    const match = line.match(/^- \*\*(.+?)\*\* (.+)$/)
    if (!match) continue
    const item = document.createElement('li')
    const title = document.createElement('strong')
    title.textContent = match[1] + '. '
    item.append(title,match[2])
    notes.push(item)
  }
  if (notes.length) document.querySelector('#notes').replaceChildren(...notes)
}
latest().catch(() => {})

const viewer = document.querySelector('dialog')
const shots = [...document.querySelectorAll('.shots a')]
if (viewer && viewer.showModal) {
  let current = 0
  const full = viewer.querySelector('#full')
  function display(index) {
    current = (index + shots.length) % shots.length
    const link = shots[current]
    full.src = link.href
    full.alt = link.querySelector('img').alt
    viewer.querySelector('#shotTitle').textContent = link.textContent
  }
  shots.forEach((link,index) => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    display(index)
    viewer.showModal()
  }))
  viewer.querySelector('#close').onclick = () => viewer.close()
  viewer.querySelector('#prev').onclick = () => display(current - 1)
  viewer.querySelector('#next').onclick = () => display(current + 1)
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') display(current + 1)
    if (event.key === 'ArrowLeft') display(current - 1)
  })
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close()
  })
}
