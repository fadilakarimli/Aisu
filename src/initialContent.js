const projects = [
  {
    name: 'Code Academy',
    slug: 'code-academy',
    url: 'https://www.instagram.com/s/aGlnaGxpZ2h0OjE3ODYxMjY1Nzg5NjE2MjA3?story_media_id=3823518289796191902&igsh=cGw0NXk4am1pbWtt',
  },
  {
    name: 'SİMA',
    slug: 'sima',
    url: 'https://www.instagram.com/reel/DSNXR8XiPlc/?igsh=emU1Y3JpYXkxdWMx',
  },
  {
    name: 'Chipsim',
    slug: 'chipsim',
    url: 'https://www.instagram.com/s/aGlnaGxpZ2h0OjE4MTAyMTM5MzYzNzM3OTIx?story_media_id=3861505112032524387&igsh=b2NlaWpueTQwc2x4',
  },
  {
    name: 'Saat Store',
    slug: 'saat-store',
    url: 'https://www.instagram.com/reel/DXZ2dwFDFLp/?igsh=cG14dGtzd3ltd2Zh',
  },
  {
    name: 'Bee Burger',
    slug: 'bee-burger',
    url: 'https://www.instagram.com/s/aGlnaGxpZ2h0OjE3OTA3MTcyMjYwMjA0MjQ4?story_media_id=3815853676364112002&igsh=MTRmNG04OGhyOWdrdA==',
  },
]

const tools = [
  ['ChatGPT', 'Gemini', 'Claude'],
  ['Midjourney', 'Photoshop', 'Illustrator'],
  ['After Effects', 'Kling', 'Veo'],
]

const links = {
  ChatGPT: 'https://chatgpt.com/',
  Gemini: 'https://gemini.google.com/',
  Claude: 'https://claude.ai/',
  Midjourney: 'https://www.midjourney.com/',
  Photoshop: 'https://www.adobe.com/products/photoshop.html',
  Illustrator: 'https://www.adobe.com/products/illustrator.html',
  'After Effects': 'https://www.adobe.com/products/aftereffects.html',
  Kling: 'https://klingai.com/',
  Veo: 'https://deepmind.google/models/veo/',
}

export const initialContent = {
  revision: 0,
  projects: projects.map(({ name, slug, url }) => ({
    id: slug, name, url, image: '/work/' + slug + '.jpg',
  })),
  skills: tools.flatMap((group, category) => group.map((name, index) => ({
    id: name.toLowerCase().replaceAll(' ', '-'),
    name,
    category,
    icon: category * 3 + index,
    url: links[name],
  }))),
}
