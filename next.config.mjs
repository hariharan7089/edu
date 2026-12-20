/** @type {import('next').NextConfig} */
import * as path from 'path';
const nextConfig = {
    webpack: (config) => {
        config.module.rules.push({
          test: /\.node/,
          exclude:
          [
            path.resolve(process.cwd(), 'node_modules', 'firebase'),
            path.resolve(process.cwd(), 'node_modules', '@firebase'),
          ],
          use: "raw-loader",
        });
        // pdf.js optionally imports the Node canvas package; the browser build doesn't need it
        config.resolve.alias.canvas = false;
    return config;
      },
};

export default nextConfig;
