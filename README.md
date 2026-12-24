# Cambia Paisagem

A platform for booking private tours in Lisbon, Portugal. Hosted at [cambiatours.com](https://cambiatours.com). Built with [Astro](https://astro.build) and deployed on [Cloudflare Pages](https://pages.cloudflare.com).

- [Domain settings](https://dash.cloudflare.com/808edf93dcf4598bd94f25d7cb6e1b19/cambiatours.com)
- [Cloudflare Pages settings](https://dash.cloudflare.com/808edf93dcf4598bd94f25d7cb6e1b19/workers/services/view/cambia-paisagem/production)

## Commands 👩‍💻

The Node.js and pnpm versions are set in `package.json`. If you use [mise](https://mise.jdx.dev), run `mise trust` and `mise install` once to get them.

All commands are run from the root of the project, from a terminal:

| Command                       | Action                                                                         |
| :---------------------------- | :----------------------------------------------------------------------------- |
| `pnpm install`                | Installs dependencies                                                          |
| `pnpm run dev`                | Starts local dev server at `localhost:4321`                                    |
| `pnpm run build`              | Build your site to `./.cloudflare/output/`                                     |
| `pnpm check`                  | Checks types, unused code and the email tests. Run it before you push          |
| `pnpm run preview`            | Preview your build locally, before deploying                                   |
| `pnpm run optimize-resources` | Optimize `.png`, `.jpg`, `.avif` resources in the assets directory             |
| `pnpm run generate-qr-codes`  | Generates a QR Code for each available tour. Output can be found at `./output` |
| `pnpm run astro ...`          | Run CLI commands like `astro add`, `astro check`                               |
| `pnpm run astro -- --help`    | Get help using the Astro CLI                                                   |

## Deployment 🚀

Cloudflare builds and deploys automatically from GitHub. The Worker is configured in `cloudflare.config.ts`, and these commands are set in the dashboard under Settings > Build:

- Build command: `pnpm build`
- Deploy command: `npx cf deploy --prebuilt`
- Version command (non-production branches): `npx cf workers versions create --prebuilt`

`RESEND_API_KEY`, `FROM_EMAIL` and `CONTACT_EMAIL` must be stored as secrets under Settings > Variables and Secrets. Plain text variables set there are removed on deploy.

## Code guidelines 🤖

Use Astro if possible to improve static rendering and performance. There is no UI framework or component library: use native HTML such as `<dialog>`, `popover` and date inputs, with small scripts in `src/scripts`. Use plain CSS in the `<style>` of each component. Use CSS variables for colors and fonts. If you are missing a variable, add it to the `:root` selector in `src/styles/global.css`. For icons, use the [Tabler Icons](https://tabler-icons.io/) library. Follow these guidelines to maintain consistency and readability in the codebase. Ensure images are optimized before pushing them to the repository, using the provided optimization script.

## Home page content 🏠

- **Featured tours, contact details and the GetYourGuide link:** `src/config.ts`.
- **Theme songs:** add `en.mp3`, `pt.mp3` and `de.mp3` to `src/assets/audio`. The play button appears for each language that has a file.
- **Hero video:** `src/assets/video`. Keep it short, silent and below 2 MB.
- **Placeholders:** search the code for `PLACEHOLDER` to find what still needs real content.

The look is described in `DESIGN.md`.

## Image optimization 📸

Although we also use the built-in Astro image optimization features, we want to optimize the images before adding them to the project, to reduce the size of the repository. To optimize the images, run the following command in the terminal:

```sh
pnpm optimize-resources
```

This script converts `.png`, `.jpg` and `.avif` images to WebP with a quality of 95%, and resizes them to a maximum dimension of 1024 pixels, while maintaining the aspect ratio. The optimized images are saved in the same directory with snake case names, and replace the original images. If a conversion fails, the original image is kept.

You can tweak the optimization settings by changing the `QUALITY` and `MAX_DIMENSION` values in `optimize_resources.mjs`. The script processes all images in `src/assets/images`, including new directories.

## Generating QR Code for the Tours 🤳

Individual QR codes can be generated for each tour, linking them directly to it's page on the `https://www.cambiatours.com` website. To generate the QR codes, run the following command in the terminal:

```sh
./generate_qr_codes.sh
```

The script requires `qrencode` to be installed on your system. You can install it using Homebrew on macOS:

```sh
brew install qrencode
```

The generated QR codes will be named after it's tour's name and can be found at `./output`

## To do list ✏️

- ~~improve email template~~
- ~~send a confirmation email to the user after they submit the contact form, with the details of their request and a link to the tour page.~~
- ~~add domain for hosting: https://resend.com/domains~~
- ~~generate QR codes to go to the tour page.~~
- ~~add transfer service from airport to hotel and back.~~
- ~~add tours received in email~~
- ~~properly configure environmental variables for production and development~~
- Add support for web mcp to send email requests
- ~~add rate limiting to the contact apis~~
- redirect on the server automatically to the correct language based on the browser settings. Dependent on https://github.com/withastro/astro/pull/15686
- ~~fix env vars in production~~
