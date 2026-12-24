(() => {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)')
  const header = document.querySelector('body:not(.guidePage) > header')
  const steps = document.querySelector('.jump')
  const groups = [header?.querySelector('nav'), steps].filter(Boolean).map(nav => ({
    nav, links: [...nav.querySelectorAll('a[href^="#"]')].map(link => ({
      link, section: document.getElementById(link.hash.slice(1))
    })).filter(entry => entry.section)
  }))
  // Content stays visible if scripting or observers are unavailable.
  if ('IntersectionObserver' in window && motion.matches) {
    const observer = new IntersectionObserver(entries => {
      for (const {target,isIntersecting} of entries) {
        if (!isIntersecting) continue
        observer.unobserve(target)
        if (target.matches(':target,:focus-within') || !motion.matches) continue
        target.classList.add('arrive')
        target.addEventListener('animationend', () => target.classList.remove('arrive'), {once:true})
      }
    })
    document.querySelectorAll('main > section[id]:not(#setup), #setup > .setupTitle, .guide section, .guide figure').forEach(section => {
      if (section.getBoundingClientRect().top >= innerHeight) observer.observe(section)
    })
  }
  let scheduled = false
  function update() {
    scheduled = false
    const top = header?.offsetHeight || 0
    const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 2
    for (const {nav,links} of groups) {
      const nested = nav === steps
      const edge = top + (nested ? nav.offsetHeight : 0) + 26
      let active
      for (const entry of links) {
        const box = entry.section.getBoundingClientRect()
        if (box.top <= edge && box.bottom > edge) active = entry
      }
      if (end && (!nested || document.body.classList.contains('guidePage'))) active = links[links.length - 1]
      for (const entry of links) {
        if (entry !== active) {
          if (entry.link.hasAttribute('aria-current')) entry.link.removeAttribute('aria-current')
        } else if (!entry.link.hasAttribute('aria-current')) {
          entry.link.setAttribute('aria-current','location')
          if (nested && nav.scrollWidth > nav.clientWidth) {
            nav.scrollLeft = entry.link.offsetLeft - (nav.clientWidth - entry.link.offsetWidth) / 2
          }
        }
      }
    }
  }
  function schedule() {
    if (!scheduled) requestAnimationFrame(update)
    scheduled = true
  }
  addEventListener('scroll',schedule,{passive:true})
  addEventListener('resize',schedule)
  addEventListener('load',schedule)
  document.addEventListener('toggle',schedule,true)
  update()
})()
