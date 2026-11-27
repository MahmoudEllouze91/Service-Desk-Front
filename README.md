# Service-Desk-Front
A simple frontend application to train myself with React. Functionally, the application will allow to create and see demands and interact with them as a user, operator, and responsable.

## Requirements

- Node.js
- npm

## Installation

Download the project trough Github with this command
```sh
git clone https://github.com/MahmoudEllouze91/Service-Desk-Front.git
```

Go to the root path of the project and run this command to install the packages of the application
```sh
npm install
```

After the package installation run this command.
```sh
npm run dev
```
The serviceDesk application will bee available on the local URL http://localhost:5173/

## Design tokens

The platform's visual defaults are centralized in
[`src/styles/design-tokens.css`](./src/styles/design-tokens.css). Edit its
`--sd-*` custom properties to choose the color palette, typography, spacing,
corner radii, shadows, and content widths. The dark theme has its own surface,
text, border, and shadow defaults in the `[data-bs-theme='dark']` block.

For primary, secondary, success, info, warning, and danger colors, update both
the hex token and its matching `-rgb` token so Bootstrap buttons, badges, and
other contextual styles stay in sync.

Button appearance can be adjusted with the `--sd-button-*` tokens. Table status
and urgency tags use `--sd-tag-*` tokens for each label's background, text,
border, padding, typography, and radius.