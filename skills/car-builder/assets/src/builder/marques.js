// Original example identities. Coordinate frame is 100 units across, Y up.
// Use one outline definition for physical brightwork and UI artwork.
import { ExtrudeGeometry, Group, Mesh, Shape } from 'three'

export const marques = {
  avelune: {
    name: 'Avelune',
    accent: '#edb660',
    // A folded fan with a suspended enamel lozenge.
    metal: [
      [
        [-50, 17],
        [-30, 11],
        [-8, -19],
        [-8, -31],
        [-34, -7]
      ],
      [
        [50, 17],
        [30, 11],
        [8, -19],
        [8, -31],
        [34, -7]
      ],
      [
        [-23, 24],
        [-13, 21],
        [-6, 4],
        [-9, -5]
      ],
      [
        [23, 24],
        [13, 21],
        [6, 4],
        [9, -5]
      ]
    ],
    enamel: [
      [
        [0, 33],
        [5, 15],
        [0, -1],
        [-5, 15]
      ]
    ]
  },
  brasken: {
    name: 'Brasken',
    accent: '#ff592f',
    // Two cut rails with a diagonal ember between them.
    metal: [
      [
        [-50, 23],
        [14, 23],
        [5, 10],
        [-32, 10]
      ],
      [
        [-28, 4],
        [0, 4],
        [-11, -5],
        [-17, -5]
      ],
      [
        [27, 23],
        [50, 23],
        [41, 10],
        [18, 10]
      ],
      [
        [14, 4],
        [37, 4],
        [18, -23],
        [-5, -23],
        [4, -10],
        [16, -10],
        [19, -6],
        [7, -6]
      ]
    ],
    enamel: [
      [
        [-29, -23],
        [5, 4],
        [10, 4],
        [-9, -23]
      ]
    ]
  },
  taviko: {
    name: 'Taviko',
    accent: '#55d4c1',
    // A bent ribbon with a freestanding folded corner.
    metal: [
      [
        [-50, 9],
        [-33, 26],
        [50, 26],
        [35, 11],
        [-22, 11],
        [-33, 0],
        [-22, -11],
        [-9, -11],
        [-24, -26],
        [-31, -26],
        [-50, -7]
      ],
      [
        [-16, -26],
        [14, 5],
        [32, 5],
        [1, -26]
      ]
    ],
    enamel: [
      [
        [-22, 5],
        [5, 5],
        [-6, -6],
        [-22, -6],
        [-27, 0]
      ]
    ]
  }
}

// The caller supplies two dedicated per-car materials shared by badge instances.
// Local +Z points out of the mounting surface. Width is in metres.
export function makeBadge(mark, metal, enamel, width) {
  if (!(width > 0 && Number.isFinite(width))) throw Error('Invalid badge width')
  const badge = new Group()
  badge.name = mark.name + ' emblem'
  badge.scale.setScalar(width / 100)
  for (const [polygons, material] of [
    [mark.metal, metal],
    [mark.enamel, enamel]
  ]) {
    const shapes = polygons.map((points) => {
      const shape = new Shape()
      shape.moveTo(...points[0])
      for (const p of points.slice(1)) shape.lineTo(...p)
      shape.closePath()
      return shape
    })
    const g = new ExtrudeGeometry(shapes, {
      depth: 1.35,
      bevelEnabled: true,
      bevelSize: 0.36,
      bevelThickness: 0.36,
      bevelSegments: 2
    })
    g.translate(0, 0, 0.36)
    const mesh = new Mesh(g, material)
    mesh.userData.lodPolicy = 'keep'
    badge.add(mesh)
  }
  return badge
}

// Use trusted local mark definitions. Let the surrounding UI supply the accessible name.
export function badgeSVG(mark, metal = '#e4e9ee') {
  const layer = (polygons, fill) =>
    polygons
      .map(
        (points) =>
          '<polygon fill="' + fill + '" points="' + points.map(([x, y]) => x + ',' + -y).join(' ') + '"/>'
      )
      .join('')
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-52 -36 104 72" aria-hidden="true">' +
    layer(mark.metal, metal) +
    layer(mark.enamel, mark.accent) +
    '</svg>'
  )
}
