(function passwordAnalyzerApp() {
  "use strict";

  const MAX_FILE_SIZE = 200 * 1024 * 1024;
  const numberFormat = new Intl.NumberFormat();
  const elements = {
    tabText: document.getElementById("tab-text"),
    tabFile: document.getElementById("tab-file"),
    panelText: document.getElementById("panel-text"),
    panelFile: document.getElementById("panel-file"),
    textInput: document.getElementById("text-input"),
    analyzeTextButton: document.getElementById("analyze-text-btn"),
    analyzeFileButton: document.getElementById("analyze-file-btn"),
    fileInput: document.getElementById("file-upload"),
    fileName: document.getElementById("file-name"),
    fileDropZone: document.getElementById("file-drop-zone"),
    encodingSelect: document.getElementById("file-encoding"),
    clearButton: document.getElementById("clear-btn"),
    exportCsvButton: document.getElementById("export-csv-btn"),
    exportChartButton: document.getElementById("export-chart-btn"),
    topCountSelect: document.getElementById("top-count"),
    statusMessage: document.getElementById("status-message"),
    progressPanel: document.getElementById("progress-panel"),
    progressFill: document.getElementById("progress-fill"),
    progressText: document.getElementById("progress-text"),
    resultsPlaceholder: document.getElementById("results-placeholder"),
    resultsContainer: document.getElementById("results-container"),
    entropyValue: document.getElementById("entropy-value"),
    passwordCount: document.getElementById("total-passwords"),
    totalCharacters: document.getElementById("total-chars"),
    uniqueCharacters: document.getElementById("unique-chars"),
    averageLength: document.getElementById("average-length"),
    minLength: document.getElementById("min-length"),
    maxLength: document.getElementById("max-length"),
    frequencySummary: document.getElementById("frequency-summary"),
    chartFallback: document.getElementById("chart-fallback"),
    lengthChartFallback: document.getElementById("length-chart-fallback"),
    characterCanvas: document.getElementById("entropy-chart"),
    lengthCanvas: document.getElementById("length-chart"),
  };

  const categoryElements = {
    lowercase: {
      count: document.getElementById("count-lower"),
      bar: document.getElementById("bar-lower"),
    },
    uppercase: {
      count: document.getElementById("count-upper"),
      bar: document.getElementById("bar-upper"),
    },
    digits: {
      count: document.getElementById("count-nums"),
      bar: document.getElementById("bar-nums"),
    },
    symbolsOther: {
      count: document.getElementById("count-symbols"),
      bar: document.getElementById("bar-symbols"),
    },
  };

  let selectedFile = null;
  let currentResult = null;
  let characterChart = null;
  let lengthChart = null;
  let isBusy = false;

  function formatNumber(value) {
    return numberFormat.format(value);
  }

  function setStatus(message, kind) {
    elements.statusMessage.textContent = message || "";
    elements.statusMessage.className = "status-message";
    if (kind) elements.statusMessage.classList.add(`status-${kind}`);
    elements.statusMessage.hidden = !message;
  }

  function setBusy(busy) {
    isBusy = busy;
    elements.analyzeTextButton.disabled = busy;
    elements.analyzeFileButton.disabled = busy || !selectedFile;
    elements.clearButton.disabled = busy;
    elements.textInput.disabled = busy;
    elements.fileInput.disabled = busy;
    elements.encodingSelect.disabled = busy;
    elements.analyzeTextButton.setAttribute("aria-busy", String(busy));
    elements.analyzeFileButton.setAttribute("aria-busy", String(busy));
  }

  function setProgress(percent, label) {
    const safePercent = Math.max(0, Math.min(100, percent));
    elements.progressPanel.hidden = false;
    elements.progressFill.style.width = `${safePercent}%`;
    elements.progressPanel.setAttribute("aria-valuenow", String(Math.round(safePercent)));
    elements.progressText.textContent = label || `${Math.round(safePercent)}% processed`;
  }

  function hideProgress() {
    elements.progressPanel.hidden = true;
    elements.progressFill.style.width = "0%";
    elements.progressPanel.setAttribute("aria-valuenow", "0");
  }

  function destroyCharts() {
    if (characterChart) {
      characterChart.destroy();
      characterChart = null;
    }
    if (lengthChart) {
      lengthChart.destroy();
      lengthChart = null;
    }
  }

  function setActiveTab(tab) {
    const showText = tab === "text";
    elements.panelText.hidden = !showText;
    elements.panelFile.hidden = showText;
    elements.tabText.setAttribute("aria-selected", String(showText));
    elements.tabFile.setAttribute("aria-selected", String(!showText));
    elements.tabText.classList.toggle("is-active", showText);
    elements.tabFile.classList.toggle("is-active", !showText);
    setStatus("", "");
  }

  function updateCategoryBars(result) {
    const categories = result.uniqueCharacterCounts;
    const totalUnique = result.uniqueCharacters;

    Object.entries(categoryElements).forEach(([key, refs]) => {
      const count = categories[key] || 0;
      const percentage = totalUnique ? (count / totalUnique) * 100 : 0;
      refs.count.textContent = formatNumber(count);
      refs.bar.style.width = `${percentage}%`;
      refs.bar.setAttribute("aria-valuenow", String(Math.round(percentage)));
      refs.bar.setAttribute("aria-valuetext", `${count} distinct characters, ${percentage.toFixed(1)} percent`);
      refs.bar.textContent = percentage >= 12 ? `${percentage.toFixed(0)}%` : "";
    });
  }

  function renderCharacterChart(result) {
    const topN = Number(elements.topCountSelect.value) || 30;
    const topCharacters = result.sortedCharacters.slice(0, topN);
    const labels = topCharacters.map(([character]) => window.PasswordAnalyzer.displayCharacter(character));
    const values = topCharacters.map(([, count]) => count);

    if (!window.Chart) {
      elements.chartFallback.hidden = false;
      elements.chartFallback.textContent = "Chart.js could not be loaded. The numerical results are still available.";
      return;
    }

    elements.chartFallback.hidden = true;
    if (characterChart) characterChart.destroy();
    characterChart = new window.Chart(elements.characterCanvas, {
      type: "bar",
      data: {
        labels,
        datasets: [{
          label: "Character frequency",
          data: values,
          backgroundColor: "rgba(48, 193, 211, 0.72)",
          borderColor: "rgba(48, 193, 211, 1)",
          borderWidth: 1,
          borderRadius: 5,
          maxBarThickness: 34,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 350 },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (context) => `${formatNumber(context.parsed.y)} occurrences`,
            },
          },
        },
        scales: {
          x: {
            ticks: { color: "#9aabc2", maxRotation: 55, minRotation: 0 },
            grid: { display: false },
          },
          y: {
            beginAtZero: true,
            ticks: { color: "#9aabc2", callback: (value) => formatNumber(value) },
            grid: { color: "rgba(154, 171, 194, 0.12)" },
          },
        },
      },
    });
  }

  function renderLengthChart(result) {
    const distribution = result.lengthDistribution;
    if (!window.Chart) {
      elements.lengthChartFallback.hidden = false;
      elements.lengthChartFallback.textContent = "Chart.js could not be loaded.";
      return;
    }

    // Keep the chart readable even when a corpus contains unusually long entries.
    const buckets = new Map();
    for (const [length, count] of distribution) {
      const label = length > 40 ? "41+" : String(length);
      buckets.set(label, (buckets.get(label) || 0) + count);
    }
    const labels = Array.from(buckets.keys()).sort((a, b) => {
      if (a === "41+") return 1;
      if (b === "41+") return -1;
      return Number(a) - Number(b);
    });
    const values = labels.map((label) => buckets.get(label));

    elements.lengthChartFallback.hidden = true;
    if (lengthChart) lengthChart.destroy();
    lengthChart = new window.Chart(elements.lengthCanvas, {
      type: "bar",
      data: {
        labels,
        datasets: [{
          label: "Entries",
          data: values,
          backgroundColor: "rgba(129, 140, 248, 0.72)",
          borderColor: "rgba(129, 140, 248, 1)",
          borderWidth: 1,
          borderRadius: 4,
          maxBarThickness: 30,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 350 },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (context) => `${formatNumber(context.parsed.y)} entries`,
            },
          },
        },
        scales: {
          x: { title: { display: true, text: "Password length", color: "#9aabc2" }, ticks: { color: "#9aabc2" }, grid: { display: false } },
          y: { beginAtZero: true, ticks: { color: "#9aabc2" }, grid: { color: "rgba(154, 171, 194, 0.12)" } },
        },
      },
    });
  }

  function renderResults(result) {
    currentResult = result;
    elements.resultsPlaceholder.hidden = true;
    elements.resultsContainer.hidden = false;

    elements.entropyValue.textContent = result.entropy.toFixed(4);
    elements.passwordCount.textContent = formatNumber(result.passwordCount);
    elements.totalCharacters.textContent = formatNumber(result.totalCharacters);
    elements.uniqueCharacters.textContent = formatNumber(result.uniqueCharacters);
    elements.averageLength.textContent = result.averagePasswordLength.toFixed(2);
    elements.minLength.textContent = formatNumber(result.minPasswordLength);
    elements.maxLength.textContent = formatNumber(result.maxPasswordLength);

    const topCharacter = result.sortedCharacters[0];
    elements.frequencySummary.textContent = topCharacter
      ? `Most frequent character: ${window.PasswordAnalyzer.displayCharacter(topCharacter[0])} (${formatNumber(topCharacter[1])} occurrences).`
      : "No character data is available.";

    updateCategoryBars(result);
    renderCharacterChart(result);
    renderLengthChart(result);
    elements.exportCsvButton.disabled = false;
    elements.exportChartButton.disabled = !characterChart;
  }

  function resetResults() {
    currentResult = null;
    destroyCharts();
    elements.resultsContainer.hidden = true;
    elements.resultsPlaceholder.hidden = false;
    elements.entropyValue.textContent = "0.0000";
    elements.passwordCount.textContent = "0";
    elements.totalCharacters.textContent = "0";
    elements.uniqueCharacters.textContent = "0";
    elements.averageLength.textContent = "0.00";
    elements.minLength.textContent = "0";
    elements.maxLength.textContent = "0";
    elements.frequencySummary.textContent = "Frequency details will appear after analysis.";

    Object.values(categoryElements).forEach((refs) => {
      refs.count.textContent = "0";
      refs.bar.style.width = "0%";
      refs.bar.textContent = "";
      refs.bar.setAttribute("aria-valuenow", "0");
    });

    elements.exportCsvButton.disabled = true;
    elements.exportChartButton.disabled = true;
  }

  function handleAnalysisError(error) {
    console.error("Password analysis failed:", error);
    setStatus(`Analysis failed: ${error.message || "Unexpected error."}`, "error");
  }

  async function analyzeTextInput() {
    if (isBusy) return;
    const input = elements.textInput.value;
    const hasEntry = input.split(/\r\n|\n|\r/).some((line) => line.length > 0);
    if (!hasEntry) {
      setStatus("Paste at least one non-empty entry before analyzing.", "error");
      elements.textInput.focus();
      return;
    }

    setBusy(true);
    setStatus("Analyzing pasted entries locally...", "info");
    try {
      // Yield once so the busy state is painted before CPU work begins.
      await new Promise((resolve) => window.setTimeout(resolve, 20));
      const result = window.PasswordAnalyzer.analyzeText(input);
      if (result.passwordCount === 0) {
        throw new Error("No non-empty entries were found. Check the pasted text.");
      }
      renderResults(result);
      setStatus(`Analysis complete: ${formatNumber(result.passwordCount)} entries processed in this browser.`, "success");
    } catch (error) {
      handleAnalysisError(error);
    } finally {
      setBusy(false);
    }
  }

  async function analyzeSelectedFile() {
    if (isBusy) return;
    if (!selectedFile) {
      setStatus("Choose a text file before starting the analysis.", "error");
      return;
    }

    setBusy(true);
    setStatus("Reading and analyzing the file locally. Its contents are not uploaded.", "info");
    setProgress(0, "Starting file analysis...");

    try {
      const result = await window.PasswordAnalyzer.analyzeFile(
        selectedFile,
        elements.encodingSelect.value,
        (bytesRead, totalBytes) => {
          const percent = totalBytes ? (bytesRead / totalBytes) * 100 : 100;
          setProgress(percent, `${formatNumber(bytesRead)} of ${formatNumber(totalBytes)} bytes read`);
        },
      );

      if (result.passwordCount === 0) {
        throw new Error("The selected file contains no non-empty entries.");
      }
      renderResults(result);
      setProgress(100, "Analysis complete");
      setStatus(`Analysis complete: ${formatNumber(result.passwordCount)} entries processed in this browser.`, "success");
    } catch (error) {
      handleAnalysisError(error);
    } finally {
      setBusy(false);
      window.setTimeout(hideProgress, 900);
    }
  }

  function acceptFile(file) {
    if (!file) return;
    setStatus("", "");

    if (file.size > MAX_FILE_SIZE) {
      selectedFile = null;
      elements.fileInput.value = "";
      elements.fileName.textContent = "File exceeds the 200 MB limit.";
      elements.fileName.classList.add("file-name-error");
      elements.analyzeFileButton.disabled = true;
      setStatus("This file is too large. Select a file smaller than 200 MB.", "error");
      return;
    }

    if (!/\.(txt|log)$/i.test(file.name) && file.type && !file.type.startsWith("text/")) {
      selectedFile = null;
      elements.fileInput.value = "";
      elements.fileName.textContent = "Unsupported file type.";
      elements.fileName.classList.add("file-name-error");
      elements.analyzeFileButton.disabled = true;
      setStatus("Select a plain-text file (.txt or .log).", "error");
      return;
    }

    selectedFile = file;
    elements.fileName.textContent = `${file.name} · ${formatFileSize(file.size)}`;
    elements.fileName.classList.remove("file-name-error");
    elements.analyzeFileButton.disabled = isBusy;
  }

  function formatFileSize(bytes) {
    if (!bytes) return "0 B";
    const units = ["B", "KB", "MB", "GB"];
    const unitIndex = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    return `${(bytes / (1024 ** unitIndex)).toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
  }

  function resetApplication() {
    if (isBusy) return;
    elements.textInput.value = "";
    elements.fileInput.value = "";
    selectedFile = null;
    elements.fileName.textContent = "No file selected · Maximum 200 MB";
    elements.fileName.classList.remove("file-name-error");
    elements.analyzeFileButton.disabled = true;
    hideProgress();
    resetResults();
    setStatus("", "");
    setActiveTab("text");
    elements.textInput.focus();
  }

  function csvCell(value) {
    let safeValue = String(value);
    if (/^[\s]*[=+\-@]/.test(safeValue)) safeValue = `'${safeValue}`;
    return `"${safeValue.replace(/"/g, '""')}"`;
  }

  function downloadBlob(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportCsv() {
    if (!currentResult) return;
    const rows = [
      ["Section", "Metric", "Value"],
      ["Summary", "Password entries", currentResult.passwordCount],
      ["Summary", "Total characters", currentResult.totalCharacters],
      ["Summary", "Unique characters", currentResult.uniqueCharacters],
      ["Summary", "Shannon entropy (bits per character)", currentResult.entropy.toFixed(8)],
      ["Summary", "Average entry length", currentResult.averagePasswordLength.toFixed(4)],
      ["Summary", "Minimum entry length", currentResult.minPasswordLength],
      ["Summary", "Maximum entry length", currentResult.maxPasswordLength],
      ["Character set", "Distinct lowercase ASCII", currentResult.uniqueCharacterCounts.lowercase],
      ["Character set", "Distinct uppercase ASCII", currentResult.uniqueCharacterCounts.uppercase],
      ["Character set", "Distinct digits", currentResult.uniqueCharacterCounts.digits],
      ["Character set", "Distinct symbols / other", currentResult.uniqueCharacterCounts.symbolsOther],
      [],
      ["Character frequency", "Character", "Occurrences"],
    ];

    currentResult.sortedCharacters.forEach(([character, count]) => {
      rows.push(["Character frequency", window.PasswordAnalyzer.displayCharacter(character), count]);
    });
    rows.push([], ["Password length", "Length", "Entries"]);
    currentResult.lengthDistribution.forEach(([length, count]) => {
      rows.push(["Password length", length, count]);
    });

    const csv = `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}`;
    downloadBlob(csv, "password-entropy-analysis.csv", "text/csv;charset=utf-8");
  }

  function exportChart() {
    if (!characterChart) {
      setStatus("The character chart is not available to export.", "error");
      return;
    }
    const anchor = document.createElement("a");
    anchor.href = characterChart.toBase64Image("image/png", 1);
    anchor.download = "character_distribution.png";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }

  elements.tabText.addEventListener("click", () => setActiveTab("text"));
  elements.tabFile.addEventListener("click", () => setActiveTab("file"));
  elements.analyzeTextButton.addEventListener("click", analyzeTextInput);
  elements.analyzeFileButton.addEventListener("click", analyzeSelectedFile);
  elements.clearButton.addEventListener("click", resetApplication);
  elements.exportCsvButton.addEventListener("click", exportCsv);
  elements.exportChartButton.addEventListener("click", exportChart);
  elements.topCountSelect.addEventListener("change", () => {
    if (currentResult) {
      renderCharacterChart(currentResult);
      elements.exportChartButton.disabled = !characterChart;
    }
  });

  elements.fileInput.addEventListener("change", (event) => {
    acceptFile(event.target.files && event.target.files[0]);
  });

  ["dragenter", "dragover"].forEach((eventName) => {
    elements.fileDropZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      elements.fileDropZone.classList.add("is-dragging");
    });
  });
  ["dragleave", "drop"].forEach((eventName) => {
    elements.fileDropZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      elements.fileDropZone.classList.remove("is-dragging");
    });
  });
  elements.fileDropZone.addEventListener("drop", (event) => {
    const file = event.dataTransfer && event.dataTransfer.files[0];
    if (file) acceptFile(file);
  });

  elements.textInput.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      analyzeTextInput();
    }
  });

  resetResults();
  setActiveTab("text");
})();
