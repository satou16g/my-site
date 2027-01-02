import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import react from "@astrojs/react";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import icon from "astro-icon";
import opengraphImages, { presets } from "astro-opengraph-images";


// ==========================================
// ▼ 【追加】画像の "タイトル" をキャプションにする関数
// ==========================================
function simpleTitleCaption() {
  return (tree) => {
    const walk = (node) => {
      if (!node.children) return;
      for (let i = 0; i < node.children.length; i++) {
        const child = node.children[i];
        if (
          child.tagName === "p" &&
          child.children?.length === 1 &&
          child.children[0].tagName === "img"
        ) {
          const img = child.children[0];
          const title = img.properties?.title;
          if (title) {
            delete img.properties.title;
            node.children[i] = {
              type: "element",
              tagName: "figure",
              properties: {},
              children: [
                img,
                {
                  type: "element",
                  tagName: "figcaption",
                  properties: {},
                  children: [{ type: "text", value: title }],
                },
              ],
            };
            continue;
          }
        }
        walk(child);
      }
    };
    walk(tree);
  };
}

// ==========================================
// ▼ 【追加】.md と .mdx で共通利用するプラグイン設定
// ==========================================
const sharedRemarkPlugins = [remarkMath];
const sharedRehypePlugins = [
  rehypeSlug,
  [
    rehypeAutolinkHeadings,
    {
      behavior: "prepend",
      properties: {
        className: "anchor",
      },
    },
  ],
  rehypeKatex,
  simpleTitleCaption, // ← 追加したキャプション変換
];

// ==========================================
// ▼ 元の設定（markdownブロックのみ追加）
// ==========================================
// https://astro.build/config
export default defineConfig({
  site: "https://astrofolio.pages.dev",
  vite: {
    plugins: [tailwindcss()],
  },
  // 【追加】通常の .md ファイル用の設定
  markdown: {
    remarkPlugins: sharedRemarkPlugins,
    rehypePlugins: sharedRehypePlugins,
    gfm: true,
  },
  integrations: [
    mdx({
      image: {
        domains: ["unsplash.com"],
      },
      optimize: true,
      shikiConfig: {
        themes: {
          light: "github-light",
          dark: "github-dark",
          langs: [],
        },
      },
      remarkPlugins: [remarkMath],
      rehypePlugins: [
        rehypeSlug,
        [
          rehypeAutolinkHeadings,
          {
            behavior: "prepend",
            properties: {
              className: "anchor",
            },
          },
        ],
        rehypeKatex,
      ],
      gfm: true,
    }),
    sitemap(),
    react({
      experimentalReactChildren: true,
    }),
    icon({
      include: {
        "fa6-solid": ["rss", "circle-half-stroke"],
        tabler: ["mail-filled"],
        "fa6-brands": ["x-twitter", "github", "instagram", "linkedin-in"],
      },
    }),
    sitemap(),
    opengraphImages({
      render: presets.waveSvg,
      options: {
        fonts: [
          {
            name: "Roboto",
            name: "Roboto",
            name: "Roboto",
            weight: 400,
            style: "normal",
            data: fs.readFileSync(
              "node_modules/@fontsource/roboto/files/roboto-latin-400-normal.woff"
            ),
          },
        ],
      },
    }),
  ],
  output: "static",
});

