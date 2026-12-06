export type Sprite = {
  rows: readonly string[]
  palette: Record<string, string>
}

const ink = '#2a2218'
const skin = '#f3c7a2'
const hair = '#6b3b22'
const coat = '#c46a4a'
const coatDeep = '#8d4632'
const pants = '#3d4a62'
const boot = '#5c3a28'
const gold = '#f0c14a'
const goldDeep = '#d4891a'
const sea = '#2f7eae'
const land = '#6ea14a'
const hull = '#8d5a32'
const sail = '#fff8ea'
const frame = '#3d8fbf'
const boiler = '#9aabb8'
const cabin = '#c4453a'
const steam = '#f4f7fb'
const stripe = '#e25b4a'
const stripeDeep = '#f3d36b'
const basket = '#c4894e'

function defineSprite(name: string, rows: string[], palette: Record<string, string>): Sprite {
  const width = rows[0]?.length ?? 0
  rows.forEach((row, index) => {
    if (row.length !== width) {
      throw new Error(`${name} row ${index} is ${row.length}, expected ${width}`)
    }
  })
  return { rows, palette }
}

export const SPRITES = {
  walk: defineSprite(
    'walk',
    [
      '................',
      '.....oooo.......',
      '....osssso......',
      '....oshhso......',
      '....osssso......',
      '.....oooo.......',
      '....occcco......',
      '...occcccco.....',
      '...ocdddcco.....',
      '....oc..co......',
      '....op..po......',
      '....op..po......',
      '....ok..ko......',
      '....ok..ko......',
      '................',
      '................',
    ],
    { o: ink, s: skin, h: hair, c: coat, d: coatDeep, p: pants, k: boot },
  ),
  bike: defineSprite(
    'bike',
    [
      '..........ss........',
      '.........s..s.......',
      '..........ss........',
      '........ffffff......',
      '.......f......f.....',
      '......f........f....',
      '.....tt........tt...',
      '....tttt......tttt..',
      '...tttttt....tttttt.',
      '...tt..tt....tt..tt.',
      '...tttttt....tttttt.',
      '....tttt......tttt..',
      '.....tt........tt...',
    ],
    { s: skin, f: frame, t: ink },
  ),
  train: defineSprite(
    'train',
    [
      '...............ss...',
      '................ss..',
      '.............oo.....',
      '............o11o....',
      '...ooooooooo11o.....',
      '..o222222222111o....',
      '..o222222222111o....',
      '..o222ww2222111o....',
      '...ooooooooooooo....',
      '..ttt...ttt...ttt...',
      '..ttt...ttt...ttt...',
      '..ttt...ttt...ttt...',
    ],
    { o: ink, s: steam, '1': cabin, '2': boiler, w: gold, t: ink },
  ),
  sail: defineSprite(
    'sail',
    [
      '.........o............',
      '........o1o...........',
      '.......o111o..........',
      '......o11111o.........',
      '.....o1111111o........',
      '....o111111111o.......',
      '...ooooooooooooooo....',
      '..o222222222222222o...',
      '...ooooooooooooooo....',
    ],
    { o: ink, '1': sail, '2': hull },
  ),
  balloon: defineSprite(
    'balloon',
    [
      '......oooo......',
      '....oo1212oo....',
      '...o12121212o...',
      '..o1212121212o..',
      '..o1212121212o..',
      '..o2121212121o..',
      '..o1212121212o..',
      '...o21212121o...',
      '....oo1212oo....',
      '......oooo......',
      '.......o........',
      '......o.o.......',
      '.....o...o......',
      '......o.o.......',
      '.....obbbbo.....',
      '.....oooooo.....',
    ],
    { o: ink, '1': stripeDeep, '2': stripe, b: basket },
  ),
  paper: defineSprite(
    'paper',
    [
      '......1111......',
      '....11222211....',
      '...1122222211...',
      '..112222222211..',
      '.11222222222211.',
      '..111111111111..',
      '....11....11....',
    ],
    { '1': ink, '2': '#d7dde4' },
  ),
  prop: defineSprite(
    'prop',
    [
      '........11......',
      '......112211....',
      '11111122222211..',
      '.11111222222211.',
      '..111122222211..',
      '....11111111....',
      '.....11..11.....',
    ],
    { '1': ink, '2': '#7daa4a' },
  ),
  jet: defineSprite(
    'jet',
    [
      '..........11....',
      '........112211..',
      '..1111122222211.',
      '1111122222222211',
      '..1111122222211.',
      '......11222211..',
      '.......111111...',
    ],
    { '1': ink, '2': '#3d8fbf' },
  ),
  supersonic: defineSprite(
    'supersonic',
    [
      '............11..',
      '..........11221.',
      '......1112222211',
      '...1112222222211',
      '......1112222211',
      '........1122211.',
      '.........11111..',
    ],
    { '1': ink, '2': '#7a5caf' },
  ),
  rocket: defineSprite(
    'rocket',
    [
      '....11....',
      '...1221...',
      '..122221..',
      '..123321..',
      '..122221..',
      '..122221..',
      '.11222211.',
      '1122222211',
      '1111..1111',
      '.11....11.',
    ],
    { '1': ink, '2': '#7ee7ef', '3': '#f0c14a' },
  ),
  bird: defineSprite(
    'bird',
    [
      '1..........1',
      '.11......11.',
      '..11111111..',
      '...111111...',
      '....1111....',
    ],
    { '1': ink },
  ),
  birdUp: defineSprite(
    'bird-up',
    [
      '1..........1',
      '11........11',
      '.1111111111.',
      '...111111...',
      '....1111....',
    ],
    { '1': ink },
  ),
  skyMoon: defineSprite(
    'moon-sky',
    [
      '..1111..',
      '.122221.',
      '12222221',
      '12233221',
      '12222221',
      '12232221',
      '.122221.',
      '..1111..',
    ],
    { '1': '#c8beb0', '2': '#f4efe4', '3': '#d9d0c2' },
  ),
}

export type SpriteId = keyof typeof SPRITES

export const ICONS = {
  sun: defineSprite(
    'sun',
    [
      '................',
      '.......11.......',
      '.......11.......',
      '......oooo......',
      '.....o1111o.....',
      '.....o1111o.....',
      '.11.o111111o.11.',
      '.....o1111o.....',
      '.....o1111o.....',
      '......oooo......',
      '.......11.......',
      '.......11.......',
      '................',
      '................',
      '................',
      '................',
    ],
    { o: ink, '1': gold },
  ),
  moon: defineSprite(
    'moon',
    [
      '................',
      '.....oooo.......',
      '...oo1111oo.....',
      '..o111111oo.....',
      '..o11111oo......',
      '.o11111oo.......',
      '.o1111oo........',
      '.o1111oo........',
      '.o11111oo.......',
      '..o11111oo......',
      '..o111111oo.....',
      '...oo1111oo.....',
      '.....oooo.......',
      '................',
      '................',
      '................',
    ],
    { o: ink, '1': goldDeep },
  ),
  sliders: defineSprite(
    'sliders',
    [
      '................',
      '.o.....oo.....o.',
      '.o.....oo.....o.',
      '.oooooooooooooo.',
      '.o.....oo.....o.',
      '.o.....oo.....o.',
      '................',
      '.o.oo.........o.',
      '.o.oo.........o.',
      '.oooooooooooooo.',
      '.o.oo.........o.',
      '.o.oo.........o.',
      '................',
      '.o.........oo.o.',
      '.o.........oo.o.',
      '.oooooooooooooo.',
    ],
    { o: ink },
  ),
  logo: defineSprite(
    'logo',
    [
      '....oooooooo....',
      '..oo11112222oo..',
      '.o111112222222o.',
      '.o111122222222o.',
      'o11111222222222o',
      'o22211111222222o',
      'o22221111122222o',
      'o22222111112222o',
      'o11222211111222o',
      'o11112222111122o',
      '.o111112222222o.',
      '.o222111112222o.',
      '..oo22222222oo..',
      '....oooooooo....',
      '................',
      '................',
    ],
    { o: ink, '1': land, '2': sea },
  ),
}


export const CLOUDS = {
  wide: defineSprite(
    'cloud-wide',
    [
      '.....11111111.....',
      '..11111111111111..',
      '111111111111111111',
      '111111111111111111',
      '.2222222222222222.',
      '..22222222222222..',
    ],
    { '1': 'var(--cloud)', '2': 'var(--cloud-shade)' },
  ),
  puff: defineSprite(
    'cloud-puff',
    [
      '....11111....',
      '..111111111..',
      '1111111111111',
      '1111111111111',
      '.22222222222.',
    ],
    { '1': 'var(--cloud)', '2': 'var(--cloud-shade)' },
  ),
  small: defineSprite(
    'cloud-small',
    [
      '..111111..',
      '1111111111',
      '1111111111',
      '.22222222.',
    ],
    { '1': 'var(--cloud)', '2': 'var(--cloud-shade)' },
  ),
}
