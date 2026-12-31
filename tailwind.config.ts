import type { Config } from "tailwindcss";

const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: token("canvas"),
        surface: token("surface"),
        ink: token("ink"),
        muted: token("muted"),
        line: token("line"),
        control: token("control"),
        accent: token("accent"),
        "on-accent": token("on-accent"),
        "accent-soft": token("accent-soft"),
        danger: token("danger"),
        "on-danger": token("on-danger"),
      },
      fontSize: {
        note: ["13px", "20px"],
        sub: ["15px", "24px"],
        body: ["17px", "28px"],
        title: ["22px", "32px"],
        large: ["28px", "40px"],
      },
      borderRadius: { control: "12px", card: "16px" },
    },
  },
  plugins: [],
};

export default config;
