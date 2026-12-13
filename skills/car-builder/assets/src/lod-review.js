// Optional review overlay. Use a positioned parent with a full-size WebGL canvas.
// render() must draw synchronously without stepping time, physics or controls.
export function mountLODReview(canvas, lods, render, initialLevel = 1) {
  const host = document.createElement('div')
  host.style.cssText = 'position:absolute;inset:0;pointer-events:none'
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = `
    <style>
      :host {font:600 13px/1.2 system-ui,sans-serif;color:#fafbfe}
      canvas {position:absolute;inset:0;width:100%;height:100%;clip-path:inset(0 calc(100% - var(--x)) 0 0)}
      .divider {position:absolute;left:var(--x);top:0;bottom:0;width:2px;background:white;box-shadow:0 0 4px #14223388}
      .handle {position:absolute;top:50%;left:1px;transform:translate(-50%,-50%);display:grid;place-items:center;
        background:#121720ee;border:2px solid white;border-radius:50%;width:38px;height:38px;pointer-events:auto;
        cursor:ew-resize;touch-action:none;user-select:none;font-size:18px}
      .handle:focus-visible,button:focus-visible {outline:3px solid #54d7ff}
      nav {display:flex;gap:3px;position:absolute;bottom:16px;left:50%;transform:translateX(-50%);padding:4px;
        border-radius:14px;background:#0f151fed;pointer-events:auto;box-shadow:0 3px 20px #0004}
      button {border:0;border-radius:10px;padding:12px clamp(7px,2vw,18px);font:inherit;
        color:inherit;cursor:pointer;background:none;white-space:nowrap}
      button[aria-pressed=true] {background:#edf3fa;color:#101724}
      output {position:absolute;top:12px;padding:7px 10px;border-radius:8px;background:#0f151fee;
        font-size:clamp(10px,2.7vw,12px);font-variant-numeric:tabular-nums}
      .left {left:10px} .right {right:10px}
    </style>
    <canvas aria-hidden="true"></canvas>
    <div class="divider"><div class="handle" role="slider" tabindex="0" aria-label="Show original percentage"
      aria-valuemin="5" aria-valuemax="95">↔</div></div>
    <output class="left"></output><output class="right"></output>
    <nav aria-label="Car detail"><button>Original</button><button>Race</button><button>Distant</button><button>Split</button></nav>`
  const $ = (s) => root.querySelector(s)
  const reference = $('canvas'),
    ctx = reference.getContext('2d')
  const handle = $('.handle')
  const buttons = [...root.querySelectorAll('button')]
  let selected = 1,
    split = true,
    last = 1,
    percent = 50
  function move(x) {
    percent = Math.max(5, Math.min(95, Math.round(x)))
    host.style.setProperty('--x', percent + '%')
    handle.setAttribute('aria-valuenow', percent)
  }
  function drag(e) {
    const rect = host.getBoundingClientRect()
    move((100 * (e.clientX - rect.left)) / rect.width)
  }
  handle.onpointerdown = (e) => {
    handle.setPointerCapture(e.pointerId)
    drag(e)
  }
  handle.onpointermove = (e) => {
    if (handle.hasPointerCapture(e.pointerId)) drag(e)
  }
  handle.onkeydown = (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      move(percent + (e.key === 'ArrowLeft' ? -2 : 2))
    }
  }
  function draw() {
    if (split && selected) {
      if (reference.width !== canvas.width) reference.width = canvas.width
      if (reference.height !== canvas.height) reference.height = canvas.height
      lods.use(0)
      render()
      ctx.globalCompositeOperation = 'copy'
      ctx.drawImage(canvas, 0, 0)
    }
    lods.use(selected)
    render()
  }
  const label = (i) => 'LOD ' + i + ' · ' + lods.triangles[i].toLocaleString('en-US') + ' tris'
  function select(level, compare = split) {
    selected = level
    if (level) last = level
    split = compare
    const show = split && selected !== 0
    reference.hidden = $('.divider').hidden = $('.left').hidden = !show
    $('.left').textContent = label(0)
    $('.right').textContent = label(level)
    buttons.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === 3 ? show : i === level)))
    draw()
  }
  buttons.forEach((btn, i) => {
    btn.type = 'button'
    btn.onclick = () => (i === 3 ? select(last, !selected || !split) : select(i))
  })
  canvas.parentElement.append(host)
  move(50)
  select(initialLevel, initialLevel !== 0)
  return {
    draw,
    select,
    dispose() {
      host.remove()
      lods.use(0)
    }
  }
}
