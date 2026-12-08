# 🔐 Password Entropy Analyzer

A Python and JavaScript-based application that analyzes password datasets using **Shannon Entropy** and visualizes character-frequency patterns. The project provides an interactive web dashboard and a Python command-line interface for exploring password distributions, character diversity, and password-length statistics.

The goal of this project is to understand how character distributions behave across a password dataset through mathematical analysis and data visualization.

---

## 📌 Project Overview

Password Entropy Analyzer is designed to examine newline-separated password datasets and generate useful statistical insights.

It provides two independent ways to perform analysis:

- **Web Application:** An interactive dashboard built with HTML, CSS, and vanilla JavaScript. It supports text input, file uploads, interactive charts, and report exports.
- **Python CLI:** A command-line application that processes large text files, calculates statistical metrics, displays results in a formatted terminal interface, and generates visualization charts.

Both interfaces follow the same core analysis rules, allowing the dataset to be analyzed locally without requiring a backend server or database.

> **Important:** The Shannon entropy calculated by this application describes the character-frequency distribution of the entire dataset. It is not an individual password-strength score and does not estimate password-cracking time.

## ✨ Key Features

### 1. Password Dataset Analysis

- Analyze newline-separated password entries.
- Calculate Shannon entropy in bits per character.
- Count total password entries.
- Calculate the total number of characters.
- Identify unique characters.
- Calculate average password length.
- Identify minimum and maximum entry lengths.
- Analyze character distribution across the dataset.

### 2. Interactive Web Dashboard

- Modern, responsive dark-themed interface.
- Paste password entries directly into a text area.
- Upload `.txt` and `.log` files.
- Drag-and-drop file uploading.
- Support for files up to 200 MB.
- Select UTF-8 or Windows-1252 encoding.
- Display file-processing progress.
- View statistical results in dashboard cards.
- Clear analysis results and start a new analysis.

### 3. Character Set Analysis

The application identifies four character categories:

| Character Category | Description |
|---|---|
| Lowercase | a–z |
| Uppercase | A–Z |
| Numbers | 0–9 |
| Symbols / Other | Special characters, whitespace, and non-ASCII characters |

The dashboard displays the number of distinct characters belonging to each category.

### 4. Data Visualization

The application generates two types of visualizations:

**Character Frequency Distribution**

Displays the most frequently occurring characters in the dataset. The browser dashboard supports Top 10, Top 20, Top 30, and Top 50 selections.

**Password Length Distribution**

Displays how password entries are distributed according to their character lengths.

### 5. Export Functionality

- Export analysis reports in CSV format.
- Download the character-frequency chart as a PNG image from the web dashboard.
- Generate character-frequency charts using Python.
- Generate password-length distribution charts using Python.

---

## 🧮 Mathematical Concept: Shannon Entropy

The project uses Shannon Entropy to measure the uncertainty associated with the character distribution of the combined password dataset.

The formula is:

\[
H(X) = -\sum_{i=1}^{n} p_i \log_2(p_i)
\]

Where:

- **H(X)** = Shannon Entropy.
- **pᵢ** = Probability of occurrence of a particular character.
- **n** = Number of distinct characters in the dataset.
- **log₂** = Logarithm with base 2.

### How the calculation works

1. Read the password dataset.
2. Count the occurrences of every character.
3. Calculate the probability of each character.
4. Apply the Shannon Entropy formula.
5. Display the final entropy value in bits per character.

A more evenly distributed character frequency generally produces a higher entropy value.

**Note:** This is corpus-level entropy. It does not account for individual password length, predictable patterns, dictionary words, password reuse, or an attacker's guessing strategy. Therefore, it should not be interpreted as a direct measurement of real-world password security.

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Python | Dataset processing and mathematical calculations |
| HTML5 | Web application structure |
| CSS3 | Responsive styling and interface design |
| JavaScript | Browser-side analysis and interactions |
| Rich | Formatted terminal output and progress indicators |
| Matplotlib | Statistical data visualization |
| Chart.js | Interactive browser charts |
| Node.js | Running JavaScript analysis-core tests |

No frontend framework or backend framework is required.

---

## 📂 Project Structure

```text
Password-Entropy-Analyzer/
│
├── index.html
├── analyzer.py
├── requirements.txt
├── README.md
├── .gitignore
│
├── assets/
│   ├── css/
│   │   └── styles.css
│   │
│   └── js/
│       ├── analyzer-core.js
│       └── app.js
│
└── tests/
    ├── test_analyzer.py
    └── test_analyzer_core.js
```

### File descriptions

- `index.html` – Main web application interface.
- `analyzer.py` – Python command-line analyzer.
- `styles.css` – Application styling and responsive layouts.
- `analyzer-core.js` – JavaScript analysis engine.
- `app.js` – Frontend functionality, dashboard updates, file uploads, and exports.
- `requirements.txt` – Required Python packages.
- `test_analyzer.py` – Python unit tests.
- `test_analyzer_core.js` – JavaScript analysis-engine tests.
- `.gitignore` – Excludes local datasets, generated charts, caches, and virtual environments.

---

## 🚀 Installation and Setup

### Prerequisites

Before running the project, make sure you have:

- Python 3.10 or newer.
- A modern web browser.
- Node.js (only required for the optional JavaScript tests).
- Git (optional, for repository management).

### Step 1: Clone the repository

```bash
https://github.com/A-Naveen989/Password-Entropy-Analyzer.git
```

Navigate into the project directory:

```bash
cd Password-Entropy-Analyzer
```

Replace `https://github.com/A-Naveen989/Password-Entropy-Analyzer.git` with your actual repository URL.

### Step 2: Create a virtual environment

**Windows PowerShell:**

```powershell
py -m venv .venv
```

Activate it:

```powershell
.\.venv\Scripts\Activate.ps1
```

**macOS / Linux:**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### Step 3: Install dependencies

```bash
python -m pip install -r requirements.txt
```

The required Python packages are:

- Rich
- Matplotlib

---

## ▶️ Running the Python Application

### Step 1: Add the dataset

Place your authorized password dataset in the project root directory.

The default filename is:

```text
rockyou.txt
```

The dataset is not included in the GitHub repository.

### Step 2: Execute the Python script

```bash
python analyzer.py
```

Alternatively, specify the input file:

```bash
python analyzer.py --file rockyou.txt
```

### Step 3: View the results

The program displays:

- Analyzed file name.
- Total password entries.
- Total characters.
- Unique characters.
- Shannon entropy.
- Average entry length.
- Minimum entry length.
- Maximum entry length.
- Distinct character-set statistics.

### Step 4: Generate visualization charts

The application generates:

```text
character_distribution.png
password_length_distribution.png
```

These charts are saved in the current directory by default.

### Additional commands

Analyze a Latin-1 encoded dataset:

```bash
python analyzer.py --file rockyou.txt --encoding latin-1
```

Generate charts without opening plot windows:

```bash
python analyzer.py --file rockyou.txt --no-show
```

Display the top 50 frequent characters:

```bash
python analyzer.py --file rockyou.txt --top 50
```

Save charts in a separate directory:

```bash
python analyzer.py --file rockyou.txt --output-dir output --no-show
```

Skip chart generation:

```bash
python analyzer.py --file rockyou.txt --no-plot
```

---

## 🌐 Running the Web Application

The web application does not require Node.js, npm, or a backend server.

### Step 1: Open the project directory

Open the folder containing `index.html`.

### Step 2: Start a local development server

**Windows PowerShell:**

```powershell
py -m http.server 8000
```

**macOS / Linux:**

```bash
python3 -m http.server 8000
```

### Step 3: Open the application

Navigate to:

```text
http://localhost:8000
```

### Step 4: Analyze your dataset

You can choose either option:

**Option 1: Paste Text**

Paste newline-separated password entries into the text area and click the Analyze button.

**Option 2: Upload File**

Select a `.txt` or `.log` file, choose its encoding, and start the analysis.

The dashboard will display the calculated statistics and corresponding visualizations.

---

## 🧪 Testing

The project includes automated tests for the Python analyzer and JavaScript analysis engine.

### Python tests

Run:

```bash
python -m unittest discover -s tests -v
```

The tests cover:

- Empty input handling.
- Different newline formats.
- Trailing newline handling.
- Shannon entropy calculations.
- Character categorization.
- Whitespace handling.
- Password-length statistics.
- UTF-8 file processing.
- Latin-1 file processing.
- File-stream chunk boundaries.

### JavaScript tests

Run:

```bash
node tests/test_analyzer_core.js
```

This verifies the browser analysis engine's calculations and edge-case handling.

The JavaScript tests use Node.js built-in modules, so no additional npm dependencies are required.

---

## ⚡ Performance and Data Handling

The Python analyzer processes files in chunks instead of loading the entire dataset into memory as one large string.

The browser application also uses streamed file reading where supported.

Both implementations maintain aggregate character and password-length counters while processing the dataset.

This reduces memory usage for large input files, although the analysis still requires memory for the collected statistics and visualization data.

### Privacy

The browser dashboard performs the analysis locally on the user's device.

- Pasted text is not sent to an application backend.
- Uploaded file contents are not sent to a Python service.
- The application does not save the input in local storage.
- CSV and PNG reports are generated only when the user requests an export.

Chart.js is loaded through the jsDelivr CDN, so an internet connection is needed for the browser charts.

---

## 📌 Limitations

- Shannon Entropy describes the combined dataset's character distribution, not individual password security.
- Browser uploads are limited to 200 MB.
- The browser encoding selector provides UTF-8 and Windows-1252.
- Browser chart rendering depends on the availability of Chart.js from its CDN.
- The application does not estimate password-cracking time.
- The application does not test credentials against external services.
- The project does not currently provide a backend API or database.

---

## 🔒 Responsible Use

This project is intended for educational, research, and authorized defensive security analysis.

Please follow responsible data-handling practices:

- Do not publish real user passwords or private credential dumps.
- Do not commit `rockyou.txt` or other sensitive password datasets to GitHub.
- Use synthetic or authorized datasets when testing and demonstrating the application.
- Never use this project to access accounts or systems without permission.

The `rockyou.txt` dataset is intentionally excluded from version control.

---

## 🎯 Project Objective

The main objective of this project is to understand password datasets through mathematical analysis, statistical calculations, and visualization.

It combines Python-based data processing with a browser-based dashboard to make character-frequency analysis easier to perform and interpret.

---

## 📄 License

No license has currently been added to this repository. Add an appropriate `LICENSE` file before granting others permission to reuse or distribute the project.

---

**Password Entropy Analyzer**  
*Understanding password patterns through Shannon Entropy and data visualization.*
