

# Production Build Report

## 1. Before Optimization

### Build command

```bash
npm run build
```

### Preview command

```bash
npm run preview
```

### Preview URL

http://localhost:4173

### Build output

| File name | Size | Gzip size |
|---|---:|---:|
| index.html | 0.47 kB | 0.30 kB |
| index-1dsBTPhf.css | 15.08 kB | 3.98 kB |
| index-DOzspYX1.js | 300.16 kB | 93.93 kB |

### Summary

- Number of JavaScript files: 1
- Total gzip size (all files): 98.21 kB
- JavaScript gzip size: 93.93 kB
- Largest JavaScript chunk: 300.16 kB

### Observation

The initial production build generates one JavaScript file containing the application code and its dependencies. This is the baseline for comparing bundle sizes after optimization.

---

## 2. After Optimization – Lazy Routes

### Build command

```bash
npm run build
```

### Build output

| File name | Size | Gzip size |
|---|---:|---:|
| index.html | 0.47 kB | 0.30 kB |
| index-Dhfc1bDT.css | 15.12 kB | 3.98 kB |
| NotFound-CpBMDn3J.js | 0.29 kB | 0.22 kB |
| Home-DoTw1wLR.js | 0.29 kB | 0.22 kB |
| UserDetail-DetTj1ym.js | 1.02 kB | 0.46 kB |
| Login-B74jMRFA.js | 1.13 kB | 0.62 kB |
| Users-CjYaeziB.js | 4.48 kB | 1.74 kB |
| useUsers-1T33I4I-.js | 8.51 kB | 3.17 kB |
| index-95vyIGXp.js | 287.67 kB | 90.71 kB |

### Summary

- Number of JavaScript files: 7
- Total JavaScript size: 303.39 kB
- Total JavaScript gzip size: 97.14 kB
- Total gzip size (all files): 101.42 kB
- Largest JavaScript chunk: 287.67 kB

### Observation

React.lazy was implemented to split page components into separate JavaScript chunks. This allows pages to be loaded when required instead of loading every page component during the initial application load.

---

## 3. After Optimization – Manual Chunks

### Build command

```bash
npm run build
```

### Build output

| File name | Size | Gzip size |
|---|---:|---:|
| index.html | 0.72 kB | 0.37 kB |
| index-Dhfc1bDT.css | 15.12 kB | 3.98 kB |
| Home-Dnjqp9GQ.js | 0.34 kB | 0.25 kB |
| NotFound--KIlIswO.js | 0.34 kB | 0.25 kB |
| rolldown-runtime-Dl_DZoUm.js | 0.59 kB | 0.35 kB |
| useUsers-CJios7Ho.js | 0.69 kB | 0.41 kB |
| UserDetail-AcYRZWjQ.js | 1.07 kB | 0.50 kB |
| Login-vV_PbCOj.js | 1.25 kB | 0.70 kB |
| Users-Cyrt1Tne.js | 2.41 kB | 1.01 kB |
| index-BwNgp3sX.js | 12.89 kB | 4.48 kB |
| query-DXTKn-lr.js | 28.64 kB | 8.83 kB |
| react-vendor-DojEwwSm.js | 256.13 kB | 81.32 kB |

### Summary

- Number of JavaScript files: 10
- Total JavaScript size: 304.35 kB
- Total JavaScript gzip size: 98.10 kB
- Total gzip size (all files): 102.45 kB
- Largest JavaScript chunk: 256.13 kB

### Observation

Manual chunking was configured using Rolldown code splitting. React-related libraries and TanStack React Query were separated into their own chunks.

This reduced the largest JavaScript chunk from 287.67 kB to 256.13 kB. However, the total gzip size increased slightly because splitting code into multiple files does not automatically reduce the total amount of code.

---

## 4. Before / After Comparison

| Build stage | Emitted files | JavaScript files | Total JS (kB) | Total gzip (kB) | Largest chunk |
|---|---:|---:|---:|---:|---:|
| Before optimization | 3 | 1 | 300.16 | 98.21 | 300.16 kB |
| After lazy routes | 9 | 7 | 303.39 | 101.42 | 287.67 kB |
| After manual chunks | 12 | 10 | 304.35 | 102.45 | 256.13 kB |

**Note:** Total JS is the sum of the uncompressed JavaScript chunks. Total gzip includes HTML, CSS, and JavaScript files. Emitted file count includes HTML, CSS, and JavaScript files.

### Comparison observation

- The initial build generated one large JavaScript file.
- Lazy loading separated the page components into individual chunks.
- Manual chunking separated React-related libraries and React Query into dedicated chunks.
- The largest JavaScript chunk decreased from 300.16 kB to 256.13 kB.
- Total gzip size increased slightly from 98.21 kB to 102.45 kB.

The main improvement is better code splitting and smaller individual chunks, rather than a reduction in total bundle size.

---

## 5. Chunk Map

The following table explains the purpose of each emitted JavaScript chunk in the manual chunk build.

| Emitted chunk | Route / Library |
|---|---|
| `index-*.js` | Main application entry and shared application code |
| `react-vendor-*.js` | React, React DOM, and React Router |
| `query-*.js` | TanStack React Query |
| `Home-*.js` | Home page component |
| `Users-*.js` | Users list page component |
| `UserDetail-*.js` | User details page component |
| `Login-*.js` | Login page component |
| `NotFound-*.js` | Not Found page component |
| `useUsers-*.js` | Shared user query hooks |
| `rolldown-runtime-*.js` | Runtime support for generated chunks |

The asterisk (*) represents the changing hash in each generated filename.

---

## 6. Treemap Screenshot

The bundle visualization was generated using `rollup-plugin-visualizer`.

The generated report is available at:

`dist/stats.html`

The treemap helps identify large modules and understand how much space each module occupies in the bundle.

**Screenshot:**

![Bundle treemap screenshot](treemap.png)

*Note: Save your actual screenshot from `dist/stats.html` as `treemap.png` in the same folder as this BUILD.md file. The image link will work when the screenshot is saved there.*

---

## 7. Top 3 Largest Modules (Offenders)

The following modules were identified while inspecting the bundle treemap.

| Module | Size | Suggested action | Reason |
|---|---|---|---|
| `react-dom-client.production.js` | 640.03 KB rendered / 128.39 KB gzip | Accept | It is an essential React dependency responsible for rendering the application in the browser. |
| `react-router/dist/development/chunk-YDNE64FV.mjs` | To be confirmed from treemap tooltip | Investigate | The module path contains `development`. Check why this version appears in the production bundle. |
| `react.production.js` | To be confirmed from treemap tooltip | Accept | React is required to build and run the application's components. |

**Note:** Module sizes are different from the emitted chunk sizes shown in the Vite build output. The exact sizes of the second and third modules should be checked using their treemap tooltips.

---

## 8. Webpack Mapping

The same code-splitting concept can be expressed in Webpack using `entry`, `output`, and `optimization.splitChunks`.

The following is an illustrative configuration snippet, not a complete working setup.

```js
module.exports = {
  entry: './src/main.jsx',

  output: {
    filename: '[name].[contenthash].js',
    chunkFilename: '[name].[contenthash].js',
    path: __dirname + '/dist',
    clean: true,
  },

  optimization: {
    splitChunks: {
      chunks: 'all',

      cacheGroups: {
        reactVendor: {
          test: /[\\/]node_modules[\\/](react|react-dom|react-router-dom)[\\/]/,
          name: 'react-vendor',
          priority: 20,
        },

        query: {
          test: /[\\/]node_modules[\\/]@tanstack[\\/]react-query[\\/]/,
          name: 'query',
          priority: 15,
        },
      },
    },
  },
};
```

### Explanation

- **entry:** Specifies the starting JavaScript file of the application.
- **output:** Defines where Webpack generates the bundled files.
- **contenthash:** Generates a hash based on file content.
- **splitChunks:** Separates shared dependencies into different chunks.
- **cacheGroups:** Groups selected libraries into separate bundles.

This configuration demonstrates how Webpack can separate React libraries and React Query into their own chunks, similar to the manual chunking performed in Vite.

---

## 9. Cache Note

Hashed filenames allow browsers to cache static assets safely.

For example, a generated filename might look like:

`react-vendor-DojEwwSm.js`

When the file content changes, its content hash also changes. The browser then receives a new filename and downloads the updated file instead of using the old cached version.

Hashed static assets can use the following cache policy:

```http
Cache-Control: public, max-age=31536000, immutable
```

- **public:** Allows browsers and shared caches to store the file.
- **max-age=31536000:** Allows the file to remain fresh for one year.
- **immutable:** Tells the browser that the file will not change at the same URL during its cache lifetime.

HTML files should generally not use the same long-lived immutable policy because they need to reference the latest generated asset filenames.

This improves loading performance by allowing browsers to reuse unchanged JavaScript and CSS files from their cache.

