const preset = require("@atlas/config/tailwind-preset.js")

/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [preset],
  darkMode: "media",
  content: [
    "./src/**/*.{ts,tsx}",
    "../../packages/ui/src/**/*.{ts,tsx}"
  ]
}
