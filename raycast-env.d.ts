/// <reference types="@raycast/api">

/* 🚧 🚧 🚧
 * This file is auto-generated from the extension's manifest.
 * Do not modify manually. Instead, update the `package.json` file.
 * 🚧 🚧 🚧 */

/* eslint-disable @typescript-eslint/ban-types */

type ExtensionPreferences = {
  /** API Key - Your FrogEater API key */
  "apiKey": string,
  /** Email - Your FrogEater email */
  "email": string
}

/** Preferences accessible in all the extension's commands */
declare type Preferences = ExtensionPreferences

declare namespace Preferences {
  /** Preferences accessible in the `add-todo` command */
  export type AddTodo = ExtensionPreferences & {}
  /** Preferences accessible in the `view-todos` command */
  export type ViewTodos = ExtensionPreferences & {}
  /** Preferences accessible in the `top-frogs` command */
  export type TopFrogs = ExtensionPreferences & {}
}

declare namespace Arguments {
  /** Arguments passed to the `add-todo` command */
  export type AddTodo = {}
  /** Arguments passed to the `view-todos` command */
  export type ViewTodos = {}
  /** Arguments passed to the `top-frogs` command */
  export type TopFrogs = {}
}

