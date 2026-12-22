import { stampsFor } from './stamps.js'

const SIZE = 1080
const SANS = "system-ui, 'Hiragino Sans', 'Yu Gothic', 'Noto Sans JP', sans-serif"
// The light theme's colours, so every shared card looks the same.
const PAGE = '#fafcfb'
const INK = '#17251f'
const SOFT = '#50645a'
const LINE = '#bccbc2'
const GREEN = '#1d6b4c'
const RED = '#b3321f'
const GOLD = '#8a6100'

function loadImage(name) {
  const image = new Image()
  image.src = import.meta.env.BASE_URL + name
  return image.decode().then(() => image)
}

function ring(ctx, x, y, radius, width) {
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, 2 * Math.PI)
  ctx.stroke()
}

/** A round ink stamp: two thin rings around kana, slightly tilted. */
function drawStamp(ctx, x, y, radius, text, color, fontSize, tilt) {
  const lines = text.length === 4 ? [text.slice(0, 2), text.slice(2)] : [text]
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(tilt)
  ctx.strokeStyle = ctx.fillStyle = color
  ring(ctx, 0, 0, radius, 4)
  ring(ctx, 0, 0, radius - 9, 3)
  ctx.font = `700 ${fontSize}px ${kanaFont()}`
  lines.forEach((line, i) => ctx.fillText(line, 0, (i - (lines.length - 1) / 2) * fontSize * 1.1))
  ctx.restore()
}

const kanaFont = () => getComputedStyle(document.documentElement).getPropertyValue('--kana')

/** Draws the result as a square picture. It shows the day's tiles but none of the answers. */
export async function drawCard({ number, date, tiles, basic, bonus, goal, complete, address }) {
  const [branch, logo] = await Promise.all([loadImage('sakura.svg'), loadImage('logo.svg')])
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const ctx = canvas.getContext('2d')
  const middle = SIZE / 2
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  ctx.fillStyle = PAGE
  ctx.fillRect(0, 0, SIZE, SIZE)
  ctx.globalAlpha = 0.75
  ctx.drawImage(branch, SIZE - 380, 0, 380, 222)
  ctx.translate(SIZE, SIZE)
  ctx.rotate(Math.PI)
  ctx.drawImage(branch, SIZE - 360, 0, 360, 210)
  ctx.resetTransform()
  ctx.globalAlpha = 1

  ctx.font = `700 76px ${SANS}`
  const nameWidth = ctx.measureText('Kanagram').width
  const left = middle - (nameWidth + 134) / 2
  ctx.drawImage(logo, left, 92, 115, 96)
  ctx.fillStyle = INK
  ctx.fillText('Kanagram', left + 134 + nameWidth / 2, 142)
  ctx.font = `500 34px ${SANS}`
  ctx.fillStyle = SOFT
  ctx.fillText(`Puzzle ${number} · ${date}`, middle, 234)

  tiles.forEach((kana, i) => {
    const x = 120 + i * 122
    ctx.fillStyle = GREEN
    ctx.beginPath()
    ctx.roundRect(x, 296, 108, 144, 16)
    ctx.fill()
    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.roundRect(x + 4, 300, 100, 129, 12)
    ctx.fill()
    ctx.fillStyle = INK
    ctx.font = `500 62px ${kanaFont()}`
    ctx.fillText(kana, x + 54, 366)
  })

  stampsFor(basic, goal).forEach(({ kana, meaning, needs, earned }, i) => {
    const x = 192 + i * 174
    if (earned) {
      drawStamp(ctx, x, 566, 70, kana, RED, kana.length === 4 ? 36 : 38, i % 2 ? 0.1 : -0.14)
    } else {
      ctx.strokeStyle = LINE
      ctx.setLineDash([12, 9])
      ring(ctx, x, 566, 70, 4)
      ctx.setLineDash([])
      ctx.fillStyle = SOFT
      ctx.font = `600 42px ${SANS}`
      ctx.fillText(needs, x, 568)
    }
    ctx.fillStyle = earned ? RED : SOFT
    ctx.font = `${earned ? 600 : 400} 27px ${SANS}`
    ctx.fillText(earned ? meaning : 'words', x, 664)
  })

  ctx.fillStyle = INK
  ctx.font = `700 88px ${SANS}`
  ctx.fillText(`${basic} of ${goal} words`, complete ? middle - 50 : middle, 772)
  if (complete) drawStamp(ctx, 912, 790, 78, '満点', GOLD, 50, -0.14)
  const extra = complete ? 'Found every single word!' : bonus > 0 ? `and ${bonus} bonus` : ''
  ctx.fillStyle = complete ? GOLD : SOFT
  ctx.font = `600 36px ${SANS}`
  ctx.fillText(extra, middle, 846)

  ctx.fillStyle = SOFT
  ctx.font = `500 34px ${SANS}`
  ctx.fillText('How many can you find?', middle, 926)
  ctx.font = `700 34px ${SANS}`
  const pill = ctx.measureText(address).width + 64
  ctx.fillStyle = GREEN
  ctx.beginPath()
  ctx.roundRect(middle - pill / 2, 958, pill, 68, 34)
  ctx.fill()
  ctx.fillStyle = '#fff'
  ctx.fillText(address, middle, 993)

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No picture'))), 'image/png'),
  )
}
