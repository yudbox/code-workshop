# 🔧 Build Tools Guide (Webpack/Vite)

> **Senior Frontend для Tricentis - Module Federation, Library Bundling, Optimization**

---

## 🎯 Почему важно для Product Integration Team?

**Shared Component Library** требует:

- Library bundling mode (не app mode)
- Tree shaking (individual component imports)
- Module Federation (runtime sharing между apps)
- Multiple build targets (ESM, CJS, UMD)

**"Familiarity with build tools like Webpack or Vite"** - ключевое требование! 🔑

---

## 📦 Vite vs Webpack

| Feature               | Vite                      | Webpack                    |
| --------------------- | ------------------------- | -------------------------- |
| **Dev Server**        | ESM-based, instant HMR ⚡ | Bundle-based, slower       |
| **Build Speed**       | esbuild (10-100x faster)  | Slower                     |
| **Library Mode**      | ✅ Built-in               | Manual config              |
| **Module Federation** | ❌ Plugin needed          | ✅ Native                  |
| **Ecosystem**         | Growing                   | Mature                     |
| **Use Case**          | Modern apps, libraries    | Enterprise, complex setups |

**Tricentis использует оба!** (Legacy apps - Webpack, New - Vite)

---

## 🏗️ Vite - Library Mode

### Basic Library Setup

```typescript
// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: resolve(__dirname, "src/index.ts"),
      name: "MyComponentLibrary", // UMD global variable
      formats: ["es", "cjs", "umd"],
      fileName: (format) => `my-lib.${format}.js`,
    },
    rollupOptions: {
      // Externalize dependencies (don't bundle)
      external: ["react", "react-dom"],
      output: {
        globals: {
          react: "React",
          "react-dom": "ReactDOM",
        },
      },
    },
  },
});
```

**Output:**

```
dist/
  my-lib.es.js    → ESM (import/export)
  my-lib.cjs.js   → CommonJS (require)
  my-lib.umd.js   → UMD (browser <script>)
```

---

### Individual Component Exports (Tree Shaking)

```typescript
// src/index.ts
export { Button } from "./components/Button";
export { Modal } from "./components/Modal";
export { Input } from "./components/Input";

// Consumer code - только Button в bundle!
import { Button } from "my-library";
```

**Advanced - Multiple Entry Points:**

```typescript
// vite.config.ts
export default defineConfig({
  build: {
    lib: {
      entry: {
        index: resolve(__dirname, "src/index.ts"),
        button: resolve(__dirname, "src/components/Button/index.ts"),
        modal: resolve(__dirname, "src/components/Modal/index.ts"),
      },
    },
  },
});

// Consumer - direct import для еще лучшего tree shaking
import { Button } from "my-library/button";
```

---

## 🧩 Module Federation (Webpack 5)

**Use Case:** Share components между apps **runtime** (без re-bundling)

**Аналогия:** Netflix имеет Header component - если обновить Header, все 10 apps получают новый Header **без redeploy**!

### Host App (Consumer)

```typescript
// webpack.config.js (host-app)
const ModuleFederationPlugin = require("webpack/lib/container/ModuleFederationPlugin");

module.exports = {
  plugins: [
    new ModuleFederationPlugin({
      name: "host",
      remotes: {
        // Удаленная library
        "component-library":
          "componentLibrary@http://localhost:3001/remoteEntry.js",
      },
      shared: {
        react: { singleton: true },
        "react-dom": { singleton: true },
      },
    }),
  ],
};
```

### Remote App (Library)

```typescript
// webpack.config.js (component-library)
module.exports = {
  plugins: [
    new ModuleFederationPlugin({
      name: "componentLibrary",
      filename: "remoteEntry.js",
      exposes: {
        "./Button": "./src/components/Button",
        "./Modal": "./src/components/Modal",
      },
      shared: {
        react: { singleton: true },
        "react-dom": { singleton: true },
      },
    }),
  ],
};
```

### Usage in Host App

```tsx
// Lazy load remote component
const RemoteButton = React.lazy(() => import("component-library/Button"));

function App() {
  return (
    <Suspense fallback="Loading...">
      <RemoteButton>Click Me</RemoteButton>
    </Suspense>
  );
}
```

**Benefits:**

- ✅ Share code runtime (no rebuild consumers)
- ✅ Independent deployments
- ✅ Version management per app
- ✅ Smaller bundles (shared dependencies)

**Drawbacks:**

- ❌ Complex setup
- ❌ Type safety challenges (need type generation)
- ❌ Network dependency (remote must be available)

---

## 🎨 CSS Handling

### CSS Modules

```typescript
// vite.config.ts
export default defineConfig({
  css: {
    modules: {
      localsConvention: "camelCase",
      generateScopedName: "[name]__[local]___[hash:base64:5]",
    },
  },
});
```

```tsx
// Button.module.css
.button {
  padding: 8px 16px;
  background: blue;
}

// Button.tsx
import styles from './Button.module.css';
<button className={styles.button}>Click</button>
// Output: <button class="Button__button___2a3bC">
```

---

### Inline Styles in Library

```typescript
// vite.config.ts - inject CSS into JS
export default defineConfig({
  build: {
    lib: {
      /* ... */
    },
    cssCodeSplit: false, // Single CSS file
  },
});

// Or extract CSS
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        assetFileNames: "my-library.css",
      },
    },
  },
});
```

---

## 🔌 Custom Plugins

### Example: Auto-generate index.ts

```typescript
// vite-plugin-auto-export.ts
import { Plugin } from "vite";
import fs from "fs";
import path from "path";

export function autoExportPlugin(): Plugin {
  return {
    name: "auto-export",
    buildStart() {
      const componentsDir = path.resolve(__dirname, "src/components");
      const components = fs.readdirSync(componentsDir);

      const exports = components
        .map((comp) => `export { ${comp} } from './components/${comp}';`)
        .join("\n");

      fs.writeFileSync(path.resolve(__dirname, "src/index.ts"), exports);

      console.log("✅ Generated exports for", components.length, "components");
    },
  };
}

// vite.config.ts
import { autoExportPlugin } from "./vite-plugin-auto-export";

export default defineConfig({
  plugins: [react(), autoExportPlugin()],
});
```

---

## ⚙️ Webpack - Advanced Config

### Custom Loader для SVG as Components

```javascript
// webpack.config.js
module.exports = {
  module: {
    rules: [
      {
        test: /\.svg$/,
        use: ["@svgr/webpack"], // SVG → React component
      },
    ],
  },
};
```

```tsx
// Usage
import Logo from "./logo.svg";
<Logo width={50} height={50} />;
```

---

### splitChunks - Optimize Vendor Bundle

```javascript
module.exports = {
  optimization: {
    splitChunks: {
      chunks: "all",
      cacheGroups: {
        // Vendor bundle
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: "vendors",
          priority: 10,
        },
        // UI library separate
        ui: {
          test: /[\\/]node_modules[\\/](react|react-dom|@radix-ui)[\\/]/,
          name: "ui",
          priority: 20,
        },
      },
    },
  },
};
```

**Output:**

```
dist/
  main.js         → Your code
  vendors.js      → All node_modules
  ui.js           → React + UI libs (cache separately!)
```

---

## 📦 Package Publishing

### package.json Setup

```json
{
  "name": "@company/ui-library",
  "version": "1.2.0",
  "type": "module",
  "main": "./dist/my-lib.cjs.js",
  "module": "./dist/my-lib.es.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/my-lib.es.js",
      "require": "./dist/my-lib.cjs.js",
      "types": "./dist/index.d.ts"
    },
    "./button": {
      "import": "./dist/button.es.js",
      "types": "./dist/button.d.ts"
    }
  },
  "files": ["dist"],
  "sideEffects": false
}
```

**Key fields:**

- `main` - CommonJS entry (Node.js)
- `module` - ESM entry (bundlers)
- `types` - TypeScript definitions
- `exports` - Modern way (supports subpaths)
- `sideEffects: false` - enable tree shaking

---

### TypeScript Definitions

```json
// tsconfig.json
{
  "compilerOptions": {
    "declaration": true,
    "declarationDir": "dist",
    "emitDeclarationOnly": true
  }
}
```

```bash
# Build types
tsc --project tsconfig.json

# Build JavaScript
vite build
```

---

## 🔬 Monorepo Setup (Turborepo)

```
my-company/
  packages/
    ui-library/          → Shared components
      package.json
      vite.config.ts
    app-1/               → Consumer app
      package.json
    app-2/
  package.json           → Root
  turbo.json
```

```json
// turbo.json
{
  "pipeline": {
    "build": {
      "dependsOn": ["^build"], // Build dependencies first
      "outputs": ["dist/**"]
    },
    "dev": {
      "cache": false
    }
  }
}
```

```json
// app-1/package.json
{
  "dependencies": {
    "@company/ui-library": "workspace:*" // Local package
  }
}
```

**Commands:**

```bash
# Build all packages (parallel!)
turbo run build

# Dev all apps
turbo run dev

# Build only changed packages
turbo run build --filter=...@main
```

---

## 🚀 Performance Optimization

### 1. Parallel Builds (esbuild)

```typescript
// vite.config.ts
export default defineConfig({
  build: {
    minify: "esbuild", // Fast!
    target: "es2015",
  },
  esbuild: {
    logOverride: { "this-is-undefined-in-esm": "silent" },
  },
});
```

---

### 2. Analyze Bundle

```bash
# Vite
npm i -D rollup-plugin-visualizer
```

```typescript
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig({
  plugins: [visualizer({ open: true })],
});
```

---

### 3. DLL Plugin (Webpack) - Cache Vendor

```javascript
// webpack.dll.config.js
module.exports = {
  entry: {
    vendor: ["react", "react-dom", "lodash"],
  },
  output: {
    filename: "[name].dll.js",
    library: "[name]_lib",
  },
  plugins: [
    new webpack.DllPlugin({
      name: "[name]_lib",
      path: path.join(__dirname, "dist", "[name]-manifest.json"),
    }),
  ],
};
```

**Build once, reuse:**

```bash
webpack --config webpack.dll.config.js  # One time
webpack --config webpack.config.js      # Regular builds - skip vendor!
```

---

## 💡 Interview Answers

**Q: "Как bundle component library для npm?"**

"Vite library mode:

```typescript
build: {
  lib: {
    entry: 'src/index.ts',
    formats: ['es', 'cjs'],
  },
  rollupOptions: {
    external: ['react', 'react-dom'],
  },
}
```

Output ESM + CJS, externalize React (peer dependency).  
package.json: `main` (CJS), `module` (ESM), `types` (.d.ts).  
`sideEffects: false` → tree shaking."

---

**Q: "Что такое Module Federation?"**

"Webpack 5 feature - share code runtime между apps без rebuild.

**Setup:**

- Remote app exposes components
- Host app imports runtime (`remoteEntry.js`)
- Shared dependencies (React singleton)

**Use case:** Microfrontends - Header component обновился → все apps автоматически получают.

**Benefit:** Independent deploys, smaller bundles."

---

**Q: "Vite vs Webpack - когда использовать?"**

"**Vite:**

- ✅ Dev server быстрый (ESM)
- ✅ Library bundling (built-in)
- ✅ Modern apps

**Webpack:**

- ✅ Module Federation
- ✅ Complex config (custom loaders)
- ✅ Legacy support

**Tricentis:** Оба - Webpack (legacy + Module Federation), Vite (new libs)."

---

**Q: "Tree shaking - как обеспечить?"**

"1. **ESM imports** (`import/export`, not `require`) 2. **sideEffects: false** в package.json 3. **Named exports** вместо default:

```typescript
// ✅ Good
export { Button, Modal };

// ❌ Bad for tree shaking
export default { Button, Modal };
```

4. **Individual entry points** (`my-lib/button`)
5. **Test:** Import 1 component → check bundle size."

---

## 📚 Best Practices

1. **Library mode** - Vite `build.lib` для component libraries
2. **External deps** - React/ReactDOM как peer dependencies
3. **Multiple formats** - ESM + CJS + UMD (compatibility)
4. **TypeScript types** - Generate .d.ts files
5. **Tree shaking** - `sideEffects: false`, named exports
6. **CSS strategy** - CSS Modules или inline (decide!)
7. **Module Federation** - для microfrontends (Webpack)
8. **Monorepo** - Turborepo/Nx для shared libraries
9. **Bundle analysis** - Regular checks (visualizer)
10. **Versioning** - Semantic versioning + changesets

## **Remember:** Build tool = foundation для shared library. Master both Vite (modern) and Webpack (enterprise)! 🏗️

## 📝 ШПАРГАЛКА: Build Tools

**Vite vs Webpack:**

- Vite: esbuild, мгновенный HMR, ESM-based dev server, built-in library mode
- Webpack: mature ecosystem, Module Federation, сложные setups

**Library Bundling (Vite):**

```js
build: {
  lib: { entry: 'src/index.ts', formats: ['es', 'cjs', 'umd'] },
  rollupOptions: { external: ['react', 'react-dom'] }
}
```

**Module Federation (Webpack 5):**

- Runtime sharing между apps (remotes + host)
- Shared dependencies (singleton React)
- Microfrontends architecture

**Tree Shaking:**

1. sideEffects: false
2. ESM imports
3. Named exports
4. Individual entry points

**Optimization:**

- Code splitting (import())
- Minification (Terser/esbuild)
- Compression (Gzip/Brotli)
- Bundle analysis (visualizer)
- Cache busting ([contenthash])

**Собеседование:** Объясняй через аналогии + trade-offs
