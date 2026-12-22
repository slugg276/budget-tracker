# Budget Tracker

A simple, friendly budget tracker built with plain HTML, CSS and JavaScript — no frameworks and no build step.

This is my first GitHub project. The goal was to build something practical while learning how a real project is structured, saved and shared.

**Live demo:** <https://slugg276.github.io/budget-tracker/>

## Features

- Add income and expenses with a description, amount, category and date
- See your balance, total income and total expenses at a glance
- Track progress toward a monthly spending goal
- View spending by category
- Filter transactions by income or expenses
- Delete transactions
- Load example data to see how it works, then clear it all in one click
- Export your transactions as a CSV file
- Data is saved in your browser with `localStorage`, so it is still there when you come back

## How to run it

Open `index.html` in your browser. That is it.

If you prefer a local server:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Project structure

```text
budget-tracker/
├── index.html   # Page structure and content
├── styles.css   # Layout, colours and responsive design
├── app.js       # App logic, totals, categories and saving data
└── README.md    # This file
```

## What I learned

- How HTML forms collect user input
- How JavaScript updates a page without reloading it
- How to calculate totals and group data by category
- How `localStorage` saves data in the browser
- How to organise a project into separate HTML, CSS and JavaScript files

## Ideas for later

- Edit a transaction instead of deleting and re-adding it
- Monthly charts
- A dark mode
- Multiple currencies
- User accounts and cloud sync

## Privacy

Your financial entries never leave your device. They are stored only in your browser's local storage.
