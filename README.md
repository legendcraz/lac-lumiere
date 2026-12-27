![Lac Lumière by Lumenvale Studio](docs/cover.jpg)

# Lac Lumière — A Living Lakeside Town

**Four seasons. Twenty-four lives. One little town.**

At seven, the café opens. A train crosses the viaduct on the far shore. By the time the streetlights come on, you might recognize someone waiting for the bus.

A free animated wallpaper for Wallpaper Engine and desktop browsers. Follow your local clock and calendar or watch an entire day in four minutes.

**[Explore the live town](https://legendcraz.github.io/lac-lumiere/)** · [Run locally](#run-locally) · [Live demo setup](#live-demo) · [Weather and privacy](#weather-and-privacy) · [Support Lumenvale Studio](#support-lumenvale-studio)

| Spring morning | Summer balloons | Autumn rain |
| --- | --- | --- |
| ![A rainbow above the blossoms](docs/spring.jpg) | ![Balloons over the lake](docs/summer.jpg) | ![Rain on the promenade](docs/autumn.jpg) |
| **Christmas market** | **Summer storm** | **Northern lights** |
| ![Market stalls in the snow](docs/winter.jpg) | ![Lightning over the mountains](docs/storm.jpg) | ![Aurora over the frozen lake](docs/aurora.jpg) |

## Run locally

**Version 3.0.2** · [Download the source ZIP](https://github.com/legendcraz/lac-lumiere/archive/refs/heads/main.zip) and extract it before opening the project.

**Browser** — Open `index.html` in a desktop browser. Press **H** for settings and **Esc** to hide them. Click the scene to enable audio. Browser settings reset on reload.

**Wallpaper Engine** — Run `node tools/wallpaper.cjs` and place the generated wallpaper folder under `wallpaper_engine/projects/myprojects/`. Open the existing `project.json` in the editor and apply the wallpaper. Use the wallpaper properties to adjust the scene.

The wallpaper runs directly from the files. No build step or API key is required.

## Explore the town

- Hover over a regular to see their name. **Meet the residents** introduces one of 24 locals at a time, with 10–20 minutes between introductions while the scene runs. Choose **Hidden**, **On hover** or **Always** to change this. Select **Replay on selection** to see the welcome card again. Try **Stories → A new book** to follow a visit to the bookshop.
- Pick a season and fixed hour or let the town follow the system clock. Set a holiday to preview its decorations.
- Adjust music, weather, transport, nature and city sounds independently.
- Start with **Balanced at 30 FPS**. Ultra renders at native resolution. Balanced caps rendering at 2560 × 1440. Eco reduces ripples and particles, removes film grain and caps rendering at 1600 × 900. For battery power, try Eco at 15 FPS.

## Weather and privacy

**Simulated** runs offline. Under **Weather source**, choose one of the following options for live conditions.

- **Custom city** uses Open-Meteo. Enter a town and a two-letter country code such as `Paris, FR`. Check the returned region. Similar names can resolve to a different town.
- **Magog, Canada** uses built-in coordinates and Open-Meteo.
- **My area (IP via GeoJS)** estimates a location from your public IP using [GeoJS](https://www.geojs.io/). A VPN can change the result. Approximate coordinates go to Open-Meteo.

The panel defaults to **Automatic** for live modes only. Choose **Compact** or **Detailed** for simulated conditions too. Switch back to **Simulated** to stop requests. The wallpaper refreshes every 15 minutes and falls back to simulation when no usable data remains. See [Privacy](PRIVACY.md).

Weather data by [Open-Meteo](https://open-meteo.com/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Geocoding data by [GeoNames](https://www.geonames.org/).

## License and privacy

Lac Lumière is free for personal use. You can study the source, make private
changes and feature the town in monetized videos and streams with credit.
Public reuploads, commercial reuse of the code and distribution of modified
editions require written permission. This is a source-available project.

[Community License 1.0](LICENSE) | [Credits](THIRD_PARTY_NOTICES.md) | [Privacy](PRIVACY.md) | [Contributing](CONTRIBUTING.md)

For permission requests, open an issue describing your intended use.

## Support Lumenvale Studio

If you enjoy watching the town come to life, you can leave a one-time tip to help fund future updates. Lac Lumière is free to use.

[♡ Support on Boosty](https://boosty.to/lumenvalestudio)

## Development

The HTML entry point loads the JavaScript modules in order. Start with `js/main.js` for the frame loop, `js/renderer.js` for scene composition, and `js/locale.js` and `project.json` for settings. Run `node tools/check.cjs` and `node tools/weather-test.cjs` from the repository root to verify the project with Node.js.

See the [change log](CHANGELOG.md) for recent work. When reporting visual issues, include the season, hour, weather, camera and graphics profile so the scene can be reproduced.

## Live demo

[Open Lac Lumière in your browser](https://legendcraz.github.io/lac-lumiere/). Pick a season, move the clock or bring rain to the lake. Sound starts muted. On a phone, swipe sideways to explore.

Run `node tools/pages.cjs` to build the static demo in `_site/`. Open `_site/index.html` to preview it locally. All assets use relative paths so the same directory works under a GitHub Pages project subpath. Only the contents of `_site/` belong in the site artifact. GitHub Pages serves the root of the `gh-pages` branch. Building locally or updating `main` does not publish changes.

Use `node tools/pages.cjs --portable` to also create a self-contained `Lac-Lumiere-Demo.html`. The demo starts muted on a clear winter evening and uses simulated weather only. Press **H** to hide the controls, **Space** to pause or swipe sideways on narrow screens. Reduced-motion mode starts paused.

Run `node tools/wallpaper.cjs` to stage a fresh local Wallpaper Engine folder with the license, credits and privacy notice. Only package the generated folder.
