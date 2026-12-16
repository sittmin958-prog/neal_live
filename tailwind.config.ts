import type { Config } from "tailwindcss";
const config: Config = { content:["./app/**/*.{ts,tsx}","./components/**/*.{ts,tsx}"], theme:{extend:{fontFamily:{sans:["var(--font-noto)","Noto Sans Myanmar","sans-serif"]},colors:{blush:"#FCE7F3",lavender:"#EDE9FE",sky:"#E0F2FE",mint:"#CCFBF1",teal:"#00A6A6"}}},plugins:[]};
export default config;