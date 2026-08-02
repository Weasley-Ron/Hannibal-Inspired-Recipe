# Hannibal-Inspired Recipe Archive

A cinematic, vintage Rolodex recipe archive built with React, React Three Fiber, and Three.js. It is an interactive 3D prop rather than a conventional recipe interface.

## Features

- One 3D Rolodex model across Full Prop, Inspect, and Detail camera states
- Dense recipe-card wheel, brass axle and knob, black metal stands, cinematic lighting
- Wheel/touch recipe flipping and a random mechanical knob
- English / Chinese UI and recipe-card content
- WeChat Mini Program shell in [`miniprogram/`](./miniprogram), designed to load the same deployed H5 experience with `<web-view>`

## Run the web app

```bash
npm install
npm run dev
```

To create the WebView-compatible production bundle:

```bash
npm run build
```

The build targets ES2017 so it can run in the WeChat WebView engine.

## WeChat Mini Program wrapper

1. Open [`miniprogram/`](./miniprogram) in WeChat DevTools.
2. Copy `miniprogram/config.example.js` to `miniprogram/config.js`.
3. Replace `archiveUrl` with the deployed HTTPS H5 address.
4. Configure that HTTPS address as a verified web-view business domain before real-device testing or release.

`config.js`, `project.private.config.json`, any AppSecret, and temporary tunnels are intentionally excluded from Git.
