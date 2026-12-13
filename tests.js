(function () {
  "use strict";

  const engine = window.CalmerTypeEngine;
  const list = document.getElementById("testResults");
  const summary = document.getElementById("summary");
  let passed = 0;
  let failed = 0;

  function check(name, run) {
    const item = document.createElement("li");
    try {
      run();
      item.className = "pass";
      item.textContent = "PASS — " + name;
      passed += 1;
    } catch (error) {
      item.className = "fail";
      item.textContent = "FAIL — " + name + ": " + error.message;
      failed += 1;
    }
    list.appendChild(item);
  }

  function assert(condition, message) {
    if (!condition) throw new Error(message || "Assertion failed");
  }

  check("generates local text for every supported language and style", function () {
    ["en", "id", "ja", "zh"].forEach(function (language) {
      ["sentences", "random", "quotes"].forEach(function (kind) {
        const text = engine.generateText(language, kind, 10);
        assert(text.length > 0, language + " " + kind + " content is empty");
      });
    });
  });

  check("produces the requested number of random words in a spaced language", function () {
    const text = engine.generateText("en", "random", 10);
    assert(text.split(/\s+/).length === 10, "expected exactly ten words");
  });

  check("shuffles words without repeats until the vocabulary cycles", function () {
    const words = engine.generateText("en", "random", 300).split(/\s+/);
    assert(new Set(words.slice(0, 50)).size === 50, "the expanded vocabulary should provide at least fifty distinct words");
    for (let index = 1; index < words.length; index += 1) {
      assert(words[index] !== words[index - 1], "neighboring words should not repeat, including across vocabulary cycles");
    }
  });

  check("cycles through varied sentences without adjacent repeats in every language", function () {
    ["en", "id", "ja", "zh"].forEach(function (language) {
      const text = engine.generateText(language, "sentences", 600);
      const sentences = text.match(/[^.!?。！？]+[.!?。！？]/g) || [];
      assert(sentences.length > 20, language + " should generate enough sentences to cross a selection cycle");
      for (let index = 1; index < sentences.length; index += 1) {
        assert(sentences[index] !== sentences[index - 1], language + " repeated a neighboring sentence");
      }
    });
  });

  check("adds only the selected symbol and number versions", function () {
    const numbers = engine.generateText("en", "random", 12, { text: false, number: true });
    const symbols = engine.generateText("en", "random", 12, { text: false, symbols: true });
    const mixed = engine.generateText("en", "random", 12, { text: true, number: true, symbols: true });
    assert(/^\d+$/.test(numbers), "number-only version should contain digits");
    assert(/^[!@#$%&*?]+$/.test(symbols), "symbol-only version should contain symbols");
    assert(/[a-z]/i.test(mixed) && /\d/.test(mixed) && /[!@#$%&*?]/.test(mixed), "combined version should include text, numbers, and symbols");
  });

  check("segments Japanese and Chinese as grapheme-aware text", function () {
    assert(engine.segmentText("あい").length === 2, "Japanese characters should be counted");
    assert(engine.segmentText("中文").length === 2, "Chinese characters should be counted");
    assert(engine.getTextUnit("ja") === "characters", "Japanese finite tests should use character counts");
    assert(engine.segmentText(engine.generateText("zh", "random", 10)).length >= 10, "Chinese random text should meet its character target");
  });

  check("scores correct characters, errors, accuracy, WPM, and completion", function () {
    const metrics = engine.getMetrics("abc", "axc", 60000);
    assert(metrics.correct === 2, "expected two correct characters");
    assert(metrics.errors === 1, "expected one error");
    assert(Math.abs(metrics.accuracy - (200 / 3)) < 0.01, "accuracy should be correct / typed");
    assert(metrics.wpm === 0.4, "WPM should use five characters per word");
    assert(metrics.complete, "typed target length should complete the test");
  });

  check("normalizes composed and decomposed Unicode before comparison", function () {
    const metrics = engine.getMetrics("é", "e\u0301", 1000);
    assert(metrics.correct === 1, "canonically equivalent characters should match");
  });

  check("keeps accuracy at 100% before any input", function () {
    const metrics = engine.getMetrics("hello", "", 0);
    assert(metrics.accuracy === 100, "empty input should start at full accuracy");
    assert(metrics.wpm === 0, "WPM should start at zero");
    assert(!metrics.complete, "empty input should not complete a non-empty target");
  });

  check("joins additional text correctly for spaced and unspaced languages", function () {
    assert(engine.appendText("calm", "day", "en") === "calm day", "English chunks need a space");
    assert(engine.appendText("静かな", "朝", "ja") === "静かな朝", "Japanese chunks should not add a space");
  });

  summary.textContent = passed + " passed, " + failed + " failed.";
  summary.className = failed ? "fail" : "pass";
}());
