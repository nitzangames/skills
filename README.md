# nitzan.games Agent Skills

| Skill | Use it for |
| --- | --- |
| [Car Builder](skills/car-builder/SKILL.md) | Build an original 3D car, compare a vehicle to photos, or check how it looks in a game. |
| [Environment Builder](skills/environment-builder) | Build tracks and other game locations, with attention to terrain, landmarks, scenery, and lighting. |

## Car Builder

[Download the standalone Car Builder ZIP](https://github.com/nitzangames/skills/releases/download/car-builder-v1.1.0/car-builder.zip) and extract the `car-builder` folder into your project's `.agents/skills/` directory. Use `~/.agents/skills/` to make it available to all your projects. This single skill includes the procedural builder, an editable coupe, lighting tools and a viewer for comparing showroom, race and distant meshes.

For a real vehicle, follow the [photo research guide](skills/car-builder/references/photo-research.md) to match the variant and camera angle. The [visual review guide](skills/car-builder/references/visual-qa.md) covers side-by-side comparisons, driver fit, wheel contact and in-game checks for each vehicle, including special opponents.

![The example coupe in the standalone studio with Original, Race, Distant and Split controls](skills/car-builder/references/studio.png)

Try this in an empty project.

> Use $car-builder to design an original two-seat coupe with a long hood, recessed headlights and five-spoke wheels. Give me editable source and a local preview. Make it work offline.

The [studio instructions](skills/car-builder/SKILL.md#run-the-standalone-studio) cover setup and controls. The release ZIP includes Three.js and meshoptimizer for offline installation. Bring Node.js with npm, a static server such as Python 3 and a WebGL 2 browser. No other repository, skill or car model is required.

## Install from source

The source version uses npm to fetch two pinned packages when setting up the studio. Install either skill independently by copying its folder.

```sh
git clone https://github.com/nitzangames/skills.git nitzan-games-skills
mkdir -p .agents/skills
cp -R nitzan-games-skills/skills/car-builder .agents/skills/
```

For Environment Builder, copy `nitzan-games-skills/skills/environment-builder` to the same destination and invoke `$environment-builder`. Its Quarter Mile and Ridge Run references describe those games' specific checkouts.

The skills are available under the [MIT License](LICENSE). The npm packages in the standalone download include their own licenses.
