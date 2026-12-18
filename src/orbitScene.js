import {
  Scene, OrthographicCamera, WebGLRenderer, Mesh, MeshBasicMaterial,
  TorusKnotGeometry, TorusGeometry, SphereGeometry, ShaderMaterial, Group,
} from 'three'

// Bands of reflected light give the rounded surfaces a polished finish.
function chrome() {
  return new ShaderMaterial({
    vertexShader: `
      varying vec3 surface;
      void main() {
        surface = normalMatrix * normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec3 surface;
      void main() {
        vec3 n = normalize(surface);
        vec3 r = reflect(vec3(0., 0., -1.), n);
        float stripe = r.y + .25 * r.x + .12 * sin(4. * r.z);
        vec3 color = mix(vec3(.13, .035, .28), vec3(.72, .45, 1.), smoothstep(-.3, .8, stripe));
        color += vec3(.62, .73, 1.) * exp(-36. * pow(abs(stripe - .65), 2.));
        color += vec3(.35, .22, .62) * exp(-20. * pow(abs(stripe + .68), 2.));
        color += vec3(1., .52, .86) * pow(1. - clamp(n.z, 0., 1.), 2.);
        color += vec3(.7, .84, 1.) * pow(max(dot(r, normalize(vec3(-.8, .5, .4))), 0.), 14.);
        gl_FragColor = vec4(color, 1.);
      }`,
  })
}

export function mountScene(canvas, paused) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) {
    canvas.classList.add('orbit-fallback')
    return
  }
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, .1, 10)
  camera.position.z = 4
  const metal = chrome()
  const bead = new SphereGeometry(1, 32, 20)
  const knot = new Mesh(new TorusKnotGeometry(.096, .033, 144, 24, 2, 3), metal)
  const rings = new Group()
  rings.position.set(.72, .56, 0)
  const ringShape = new TorusGeometry(.113, .022, 24, 80)
  const ringA = new Mesh(ringShape, metal)
  const ringB = new Mesh(ringShape, metal)
  ringB.rotation.x = Math.PI / 2
  ringB.position.x = .115
  rings.add(ringA, ringB)
  scene.add(knot, rings)

  const orbitShape = new TorusGeometry(.93, .0017, 6, 180)
  const line = new MeshBasicMaterial({ color: 0xc298ff, transparent: true, opacity: .48 })
  const orbits = [-1, 1].map((direction) => {
    const orbit = new Group()
    orbit.rotation.order = 'ZXY'
    orbit.position.y = -.035
    orbit.add(new Mesh(orbitShape, line))
    const planet = new Mesh(bead, metal)
    planet.scale.setScalar(direction > 0 ? .05 : .036)
    orbit.add(planet)
    scene.add(orbit)
    return { orbit, planet, direction }
  })

  const parent = canvas.parentElement
  let target = 0
  let turn = 0
  let time = 0
  let last = 0
  let frame
  let inView = false

  function draw() {
    knot.position.set(-.58, .52 + .02 * Math.sin(time * .7), 0)
    knot.rotation.set(.42 + time * .27, time * .45 + turn, -.3 + time * .12)
    rings.rotation.set(.48 + time * .32, .34 + time * .4 - turn, -.58)
    for (const { orbit, planet, direction } of orbits) {
      orbit.rotation.set(.78 + direction * .09, 0, direction * .54 + turn * .18)
      const angle = direction * (.29 * time + .45) + (direction < 0 ? Math.PI : 0)
      planet.position.set(.93 * Math.cos(angle), .93 * Math.sin(angle), 0)
    }
    renderer.render(scene, camera)
  }

  function animate(now) {
    const elapsed = last ? Math.min((now - last) / 1000, .05) : 0
    last = now
    time += elapsed
    turn += (target - turn) * (1 - Math.exp(-elapsed * 5))
    draw()
    frame = requestAnimationFrame(animate)
  }

  function sync() {
    cancelAnimationFrame(frame)
    last = 0
    if (!inView || document.hidden) return
    if (paused) draw()
    else frame = requestAnimationFrame(animate)
  }

  function move(event) {
    if (event.pointerType !== 'mouse' || paused) return
    const bounds = parent.getBoundingClientRect()
    target = ((event.clientX - bounds.left) / bounds.width - .5) * 1.6
  }
  function leave() { target = 0 }
  const resize = new ResizeObserver(() => {
    const side = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 1.75))
    renderer.setSize(side, side, false)
    draw()
  })
  const visibility = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
    sync()
  })
  resize.observe(canvas)
  visibility.observe(canvas)

  document.addEventListener('visibilitychange', sync)
  parent.addEventListener('pointermove', move)
  parent.addEventListener('pointerleave', leave)

  function dispose() {
    cancelAnimationFrame(frame)
    resize.disconnect()
    visibility.disconnect()

    document.removeEventListener('visibilitychange', sync)
    parent.removeEventListener('pointermove', move)
    parent.removeEventListener('pointerleave', leave)
    for (const resource of [knot.geometry, ringShape, orbitShape, bead, metal, line]) resource.dispose()
    renderer.dispose()
  }

  return {
    dispose,
    setPaused(value) {
      paused = value
      sync()
    },
  }
}
