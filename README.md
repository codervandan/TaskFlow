# TaskFlow — Task Management Application

A responsive task management application built with **HTML5, CSS3, and vanilla JavaScript**. TaskFlow helps users organize daily activities, track completed tasks, and preserve their progress using browser local storage.

## Live Demo

[View Live Application](https://codervandan.github.io/TaskFlow/)

[View Source Code](https://github.com/codervandan/TaskFlow)

## Screenshots

![alt text](image.png)

## Features

- **Task management:** Add, complete, and delete tasks dynamically.
- **Grocery tracking:** Save grocery item names, stores, custom USD unit prices, quantities, and purchase status. Edit or remove records and see list and purchased totals.
- **Progress tracking:** Display the number of completed tasks and total tasks.
- **Persistent storage:** Preserve task data across browser refreshes using `localStorage`.
- **Input validation:** Validate task descriptions and display helpful error messages.
- **Error handling:** Provide feedback when changes cannot be saved.
- **Responsive design:** Support desktop, tablet, and mobile layouts.
- **Accessibility:** Use semantic HTML, associated form labels, keyboard-accessible controls, and accessible feedback.
- **Empty state:** Display a helpful message when no tasks are available.

## Technologies Used

- HTML5
- CSS3
- JavaScript (ES6+)
- BEM methodology
- DOM API
- Web Storage API (`localStorage`)
- Git and GitHub
- GitHub Pages

## Project Architecture

TaskFlow separates application responsibilities into JavaScript modules:

- `scripts/index.js` — Manages application state, event handlers, task operations, and UI updates.
- `scripts/task.js` — Creates task elements and handles interactions through callbacks.
- `scripts/storage.js` — Validates stored data, loads tasks, and saves changes.
- `scripts/grocery.js` — Handles the grocery form, rendering, editing, and purchase status.
- `scripts/grocery-storage.js` — Validates groceries, stores prices as integer cents, calculates totals, and persists records.

CSS is organized using the BEM naming methodology, with stylesheets grouped by component.

## Getting Started

1. Clone the repository to your computer.
2. Open the project folder in Visual Studio Code.
3. Run `index.html` using Live Server, or serve the project using another local HTTP server.
4. Open TaskFlow in your browser.

The application requires no backend server or database installation.

## How to Use

1. Enter a task description in the input field.
2. Click **Add Task** to create a new task.
3. Check a task's checkbox to mark it as completed.
4. Click **Delete** to remove a task.
5. Refresh the page to verify that changes remain saved.

## Groceries

Open **Groceries** in the section navigation. Enter an item (e.g. Cereal), a store,
a price per item in US dollars, and the quantity. Save it, then edit it or mark it
purchased at any time. Purchased entries remain saved. The same item may be saved
at different stores and prices as separate records. The list total includes all
saved entries; the purchased total includes only checked entries.

## Data Storage

TaskFlow stores task data in the browser using `localStorage`.

Groceries are stored separately from tasks in the `taskflow-groceries` key.

Data is specific to each browser and website origin. Tasks are not synchronized across devices or user accounts.

## Testing

Manual functional and regression checks cover task creation, completion, deletion, validation, storage recovery, responsiveness, and keyboard interaction.

Run `npm test` for automated grocery tests covering price parsing, validation, totals, persistence, and storage failures. Automated coverage of the original task interface is still planned.

## Future Improvements

- More automated tests for task management and browser interactions.
- Task editing and filtering.
- Task sorting and prioritization.
- Optional backend integration for synchronized storage.

## Author

Daniel Quintana

Software Engineering Portfolio Project
