import js from "@eslint/js"
import { vueTsConfigs, withVueTs } from "@vue/eslint-config-typescript"
import { defineConfig, globalIgnores } from "eslint/config"
import eslintConfigPrettier from "eslint-config-prettier/flat"
import simpleImportSort from "eslint-plugin-simple-import-sort"
import eslintPluginVue from "eslint-plugin-vue"
import globals from "globals"
import tseslint from "typescript-eslint"

const config = defineConfig([
  globalIgnores(["**/dist/**", "**/build/**", "**/coverage/**"]),
  {
    files: ["**/*.ts"],
    extends: [js.configs.recommended, tseslint.configs.recommended]
  },
  {
    files: ["backend/**/*.ts", "**/*.config.ts"],
    languageOptions: {
      globals: globals.nodeBuiltin
    }
  },
  {
    files: ["frontend/**/*.ts", "frontend/**/*.vue"],
    languageOptions: {
      globals: globals.browser
    }
  },
  {
    files: ["frontend/**/*.vue"],
    extends: [js.configs.recommended, eslintPluginVue.configs["flat/recommended"]]
  },
  {
    files: ["**/*.{ts,vue}"],
    plugins: {
      "simple-import-sort": simpleImportSort
    },
    rules: {
      "simple-import-sort/imports": "error",
      "simple-import-sort/exports": "error"
    }
  }
])

export default withVueTs(config, vueTsConfigs.recommended, eslintConfigPrettier)
