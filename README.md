# nitzan.games Agent Skills

Two reusable skills used on [Quarter Mile](https://nitzan.games/quarter-mile). Use them with your coding agent to bring a similar look and feel to your own game.

| Skill | Use it for |
| --- | --- |
| [Car Builder](skills/car-builder) | Shape, fit, and review in-game cars, from silhouettes and bodywork to glazing and wheels. |
| [Environment Builder](skills/environment-builder) | Build tracks and other game locations, with attention to terrain, landmarks, scenery, and lighting. |

## Install in Codex

Clone this repository, then copy the two complete skill folders into your project's `.agents/skills/` directory. Use `~/.agents/skills/` instead to make them available to all your projects. See the [OpenAI skill installation guide](https://developers.openai.com/api/reference/cli#use-the-cli-from-a-coding-agent).

```sh
git clone https://github.com/nitzangames/skills.git nitzan-games-skills
mkdir -p .agents/skills
cp -R nitzan-games-skills/skills/car-builder nitzan-games-skills/skills/environment-builder .agents/skills/
```

Invoke `$car-builder` or `$environment-builder` in a request about your game. The main guides work with your own project's art and asset pipeline. The bundled Quarter Mile and Ridge Run references are examples for those checkouts. The Quarter Mile export and measurement scripts require the Quarter Mile source tree and its build tools.

The skills are available under the [MIT License](LICENSE).
