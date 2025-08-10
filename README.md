# React + Redux Form Builder

A dynamic form builder built with React, TypeScript, MUI, and Redux Toolkit. All data persists to localStorage (no backend).

## Tech stack
- React + TypeScript (Vite)
- Redux Toolkit + React Redux
- React Router
- MUI (Material UI)
- expr-eval (safe expression evaluation for derived fields)
- dayjs (date parsing/utilities)

## Getting started
1) Requirements
- Node.js 18+ (works with 22.x as well)

2) Install & run
```bash
npm install
npm run dev
```
The app starts at `http://localhost:5173`.

3) Build
```bash
npm run build
npm run preview
```

## Scripts
- `npm run dev`: start dev server
- `npm run build`: type-check and build
- `npm run preview`: preview the production build

## Folder structure (key files)
```
src/
  pages/
    CreatePage.tsx     # Form builder
    PreviewPage.tsx    # Preview form(s); list view and per-form preview
    MyFormsPage.tsx    # Saved forms
  components/
    RenderedField.tsx  # Field renderer for Preview
  store/
    builderSlice.ts    # In-progress builder schema
    savedFormsSlice.ts # Saved forms list
    store.ts           # Redux store
  types/
    form.ts            # Strongly typed schema definitions
  utils/
    derived.ts         # Derived field computation (expr-eval)
    validation.ts      # Validation rules
    localStorage.ts    # Saved forms persistence
    lastValues.ts      # Last submitted values per form
    lastActiveForm.ts  # Last active form id routing helper
  App.tsx, main.tsx
```

## Core concepts

### Form schema
- A form is a list of fields. Each field has:
  - `id`, `name`, `label`, `type`, `placeholder`, `defaultValue`
  - `validations`: `required`, `minLength`, `maxLength`, `email`, `passwordRule`
  - `options`: for `select`/`radio`
  - `derived`: `isDerived`, `parentFieldIds`, `formula`

### Supported field types
- `text`, `number`, `textarea`, `select`, `radio`, `checkbox`, `date`

### Validations
- Required, min/max length, email format, and a simple password rule (>= 8 chars and contains a number). Errors show in Preview on submit.

### Derived fields
- Toggle "Is Derived" to compute a field from other fields. The field becomes read-only in Preview.
- Select parent field(s) and write a formula referencing the parents by their field `name`.
- Helper functions available in formulas:
  - `ageFromDob(dateStr)` → number. Accepts `YYYY-MM-DD`, `MM/DD/YYYY`, `DD/MM/YYYY`.
  - `now()` → timestamp in ms
  - `msInYear` → 31,557,600,000
- Examples:
  - Age from DOB: `ageFromDob(dob)`
  - Amount: `price * qty`
  - Full name: `first + " " + last`

Note: The evaluator also exposes all fields by `name` to the formula scope as a fallback, but you should still select explicit parent fields to make intent clear.

## App flow walkthrough

### 1) Create a form (`/create`)
- Add fields via the toolbar.
- Configure each field (label, name, placeholder, default value, validations).
- For `select`/`radio`, manage options.
- For derived fields:
  1. Toggle "Is Derived" ON.
  2. Select parent fields.
  3. Enter formula (e.g., `ageFromDob(dob)`).
- Reorder fields with up/down arrows.
- Delete fields with the trash icon.
- Save form:
  - You’ll be prompted for a form name.
  - The full form schema is saved to localStorage and appears in My Forms.

### 2) Preview list (`/preview`)
- Visiting `/preview` shows a list of all saved forms (name + creation time).
- Click a form to open its preview.

### 3) Preview a specific form (`/preview/:formId`)
- Renders the chosen form exactly as an end user would see it.
- Behaviors:
  - Inputs are editable.
  - Derived fields are read-only and update live as their parents change.
  - Submit validates all fields and, on success, saves the latest values (for this form) to localStorage. These values are auto-loaded the next time you preview the same form.

### 4) My Forms (`/myforms`)
- Shows all saved forms with name and creation date.
- Open a form’s preview or delete it from here.

## Persistence (localStorage)
- Saved forms list: `formBuilder.forms.v1`
  - Array of saved form objects `{ id, name, createdAt, fields }`.
- Last values per form on successful submit: `formBuilder.lastValues.v1`
  - Map: `{ [formId]: { [fieldName]: value } }`
- Last active form id (used for optional routing helpers): `formBuilder.lastActiveFormId.v1`

## Type-specific defaults
- Builder enforces type-appropriate defaults:
  - `checkbox`: default is boolean toggle
  - `number`: numeric input; saved as number
  - `date`: `YYYY-MM-DD`
  - `select`/`radio`: default is one of the defined option values

## Troubleshooting
- Blank `/preview` page:
  - Make sure you have saved forms; `/preview` lists them. If none, build a form in `/create` and save.
- Derived value not updating:
  - Ensure the formula references the exact field `name` (not the label).
  - Check that parent fields are selected under "Select Parent Fields".
  - For DOB-based age, the DOB must be a valid date (browser date input enforces `YYYY-MM-DD`).
- Clear last values for all forms (e.g., if the saved shape changed during development):
```js
localStorage.removeItem('formBuilder.lastValues.v1')
```
- Clear saved forms (CAUTION: removes all schemas):
```js
localStorage.removeItem('formBuilder.forms.v1')
```

## Notes & limits
- There is no backend; everything persists in the browser.
- Derived fields are computed client-side and are read-only in Preview.
- The password rule is intentionally simple for demo purposes.

## License
MIT (or as per your organization’s policy)
