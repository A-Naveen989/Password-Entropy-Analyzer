/* Shared, dependency-free analysis logic for the browser interface. */
(function attachPasswordAnalyzer(global) {
  "use strict";

  function createAccumulator() {
    const characterCounts = new Map();
    const uniqueSets = {
      lowercase: new Set(),
      uppercase: new Set(),
      digits: new Set(),
      symbolsOther: new Set(),
    };
    const lengthCounts = new Map();

    let passwordCount = 0;
    let totalCharacters = 0;
    let minPasswordLength = Infinity;
    let maxPasswordLength = 0;

    function addPassword(password) {
      if (password.length === 0) return;

      const characters = Array.from(password);
      const length = characters.length;
      if (length === 0) return;

      passwordCount += 1;
      totalCharacters += length;
      minPasswordLength = Math.min(minPasswordLength, length);
      maxPasswordLength = Math.max(maxPasswordLength, length);
      lengthCounts.set(length, (lengthCounts.get(length) || 0) + 1);

      for (const character of characters) {
        characterCounts.set(
          character,
          (characterCounts.get(character) || 0) + 1,
        );

        if (character >= "a" && character <= "z") {
          uniqueSets.lowercase.add(character);
        } else if (character >= "A" && character <= "Z") {
          uniqueSets.uppercase.add(character);
        } else if (character >= "0" && character <= "9") {
          uniqueSets.digits.add(character);
        } else {
          // Includes punctuation, whitespace, and non-ASCII characters.
          uniqueSets.symbolsOther.add(character);
        }
      }
    }

    function build() {
      let entropy = 0;
      if (totalCharacters > 0) {
        for (const count of characterCounts.values()) {
          const probability = count / totalCharacters;
          entropy -= probability * Math.log2(probability);
        }
      }

      const sortedCharacters = Array.from(characterCounts.entries())
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
      const sortedLengths = Array.from(lengthCounts.entries())
        .sort((a, b) => a[0] - b[0]);

      const uniqueCharacterCounts = {
        lowercase: uniqueSets.lowercase.size,
        uppercase: uniqueSets.uppercase.size,
        digits: uniqueSets.digits.size,
        symbolsOther: uniqueSets.symbolsOther.size,
      };

      return {
        passwordCount,
        totalCharacters,
        uniqueCharacters: characterCounts.size,
        entropy,
        averagePasswordLength: passwordCount ? totalCharacters / passwordCount : 0,
        minPasswordLength: passwordCount ? minPasswordLength : 0,
        maxPasswordLength,
        uniqueCharacterCounts,
        sortedCharacters,
        lengthDistribution: sortedLengths,
      };
    }

    return { addPassword, build };
  }

  function analyzeText(text) {
    const accumulator = createAccumulator();
    const lines = String(text).split(/\r\n|\n|\r/);
    for (const line of lines) accumulator.addPassword(line);
    return accumulator.build();
  }

  async function analyzeFile(file, encoding, onProgress) {
    if (!file || typeof file.stream !== "function") {
      const fallbackText = await file.text();
      if (typeof onProgress === "function") onProgress(file.size, file.size);
      return analyzeText(fallbackText);
    }

    const accumulator = createAccumulator();
    const decoder = new TextDecoder(encoding || "utf-8", { fatal: false });
    const reader = file.stream().getReader();
    let pendingText = "";
    let bytesRead = 0;

    try {
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;

        bytesRead += chunk.value.byteLength;
        pendingText += decoder.decode(chunk.value, { stream: true });

        const lines = pendingText.split(/\r\n|\n|\r/);
        pendingText = lines.pop() || "";
        for (const line of lines) accumulator.addPassword(line);

        if (typeof onProgress === "function") {
          onProgress(bytesRead, file.size);
        }
      }

      pendingText += decoder.decode();
      if (pendingText.length > 0) accumulator.addPassword(pendingText);
      if (typeof onProgress === "function") onProgress(file.size, file.size);
      return accumulator.build();
    } catch (error) {
      try {
        await reader.cancel();
      } catch (_cancelError) {
        // The original read error is more useful than a cancellation error.
      }
      throw error;
    } finally {
      reader.releaseLock();
    }
  }

  function displayCharacter(character) {
    const labels = {
      " ": "[space]",
      "\t": "[tab]",
      "\v": "[vertical tab]",
      "\f": "[form feed]",
    };
    if (Object.prototype.hasOwnProperty.call(labels, character)) {
      return labels[character];
    }
    if (/^[\p{C}]$/u.test(character)) {
      return `U+${character.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")}`;
    }
    return character;
  }

  global.PasswordAnalyzer = Object.freeze({
    analyzeText,
    analyzeFile,
    displayCharacter,
  });
})(window);
