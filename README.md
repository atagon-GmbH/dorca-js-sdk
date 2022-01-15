# Dorca JS SDK

Official JavaScript SDK for deploying and managing apps on the Dorca cloud platform.

## Install

```sh
npm install dorca-js-sdk
```

## Usage

```javascript
import Cloud from "dorca-js-sdk";

const cloud = Cloud(process.env.DORCA_TOKEN);

const result = await cloud.deploy({
    name: "my-app",
    type: "nodejs:20",
    source: "./",
    startFile: "index.js",
    httpPort: 3000,
});
```

Docs: [dorca.dev/docs/sdks/javascript](https://dorca.dev/docs/sdks/javascript/)
