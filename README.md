# Defect Causal Analysis Dashboard

An interactive web dashboard for the assignment **Construct a Defect Causal Analysis Dashboard Using Pareto and Ishikawa**.

## Features
- Imports defect records from CSV or JSON.
- Pareto chart with defect counts and cumulative percentage.
- Ishikawa (fishbone) diagram for a selected defect category.
- Filters by severity and date range.
- Summary metrics, quality insights and improvement suggestions.
- Export of currently filtered records to CSV.
- Responsive layout for desktop and mobile.

## Technologies
- HTML5
- CSS3
- JavaScript
- Chart.js (loaded from CDN)

## How to run
1. Extract `Defect_Causal_Analysis_Dashboard.zip`.
2. Open the extracted folder in Visual Studio Code.
3. Open `index.html` in a browser, or use the VS Code Live Server extension and click **Go Live**.
4. Internet access is required to load Chart.js and Google Fonts from their CDNs.

## Project structure
```
Defect_Causal_Analysis_Dashboard/
├── index.html
├── style.css
├── script.js
├── sample_defects.csv
└── README.md
```

## Input data format
CSV or JSON records should contain:
- `date` (YYYY-MM-DD)
- `severity` (Critical, High, Medium or Low)
- `category`
- `root_cause`

A sample CSV is included. The dashboard uses generated sample data and is not connected to a live defect tracker.

## Assignment objective
The dashboard helps a quality team identify frequent defect categories using Pareto analysis and explore possible causes using an Ishikawa diagram. The summary recommendations support prioritizing quality improvements.
