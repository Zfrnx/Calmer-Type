(function (root) {
  "use strict";

  const content = {
    en: {
      spaced: true,
      words: "breathe gentle morning quiet moment wander soft little light open window warmth settle curious steady bloom listen pause easy glow kindness wonder slow river blue sky thoughtful pages rest begin soft rain balance meadow drift calm focus".split(" "),
      sentences: [
        "Take a slow breath and let your focus settle.",
        "A quiet moment can make room for a brighter thought.",
        "Let your hands find their own comfortable rhythm.",
        "There is no hurry here, just one word at a time.",
        "The morning light wandered softly across the room.",
        "Small pauses help the mind feel open and clear.",
        "Follow the gentle sound of rain beyond the window.",
        "Give yourself a little space to begin again."
      ],
      quotes: [
        "Small steps still carry you forward.",
        "Make room for a little wonder.",
        "A gentle pace is still a way ahead.",
        "You can begin again, right here.",
        "Let the quiet moments count.",
        "Find the light in your own rhythm."
      ]
    },
    id: {
      spaced: true,
      words: "napas tenang pagi hening momen jelajah lembut kecil cahaya jendela hangat nyaman ingin stabil tumbuh dengar jeda mudah sinar kebaikan kagum lambat sungai langit pikiran halaman istirahat mulai hujan seimbang padang hanyut damai fokus".split(" "),
      sentences: [
        "Tarik napas perlahan dan biarkan pikiranmu tenang.",
        "Momen yang hening memberi ruang untuk hal baru.",
        "Biarkan jemarimu menemukan iramanya sendiri.",
        "Tak perlu terburu-buru, satu kata demi satu kata.",
        "Cahaya pagi menyelinap lembut ke dalam ruangan.",
        "Jeda kecil membantu pikiran terasa lebih jernih.",
        "Dengarkan suara hujan di balik jendela.",
        "Beri dirimu ruang untuk memulai kembali."
      ],
      quotes: [
        "Langkah kecil tetap membawamu maju.",
        "Sisakan ruang untuk rasa ingin tahu.",
        "Pelan-pelan juga berarti bergerak.",
        "Kamu selalu bisa mulai lagi.",
        "Biarkan momen hening ikut berarti.",
        "Temukan cahaya dalam iramamu sendiri."
      ]
    },
    ja: {
      spaced: false,
      words: ["朝", "静けさ", "呼吸", "窓辺", "ひかり", "小道", "雨音", "余白", "やさしさ", "青空", "木漏れ日", "休息", "好奇心", "ゆっくり", "散歩", "そよ風", "心", "穏やか", "小さな", "森", "花", "波", "旅", "時間"],
      sentences: [
        "ゆっくり息を吸って、気持ちを整えましょう。",
        "静かな時間が、新しい考えを運んできます。",
        "指先に自分らしいリズムを見つけましょう。",
        "急がなくても大丈夫。一文字ずつ進みましょう。",
        "朝の光が部屋の中をやさしく照らします。",
        "小さな休憩で、心に余白が生まれます。",
        "窓の向こうから雨の音が聞こえてきます。",
        "ここからまた始めてもいいのです。"
      ],
      quotes: [
        "小さな一歩も、前へ進む力になります。",
        "好奇心のために、心に余白を。",
        "ゆっくり進むことも、前進です。",
        "今ここから、また始められます。",
        "静かな時間も大切にしましょう。",
        "自分らしいリズムを見つけましょう。"
      ]
    },
    zh: {
      spaced: false,
      words: ["清晨", "安静", "呼吸", "窗边", "微光", "小路", "雨声", "留白", "温柔", "蓝天", "树影", "休息", "好奇", "慢慢", "散步", "微风", "心情", "平和", "小小", "森林", "花朵", "海浪", "旅程", "时光"],
      sentences: [
        "慢慢吸一口气，让心情安静下来。",
        "安静的片刻会带来新的想法。",
        "让手指找到属于自己的节奏。",
        "不用着急，一个字一个字地向前。",
        "清晨的阳光温柔地照进房间。",
        "短暂的休息能让思绪更加清晰。",
        "窗外传来细细的雨声。",
        "给自己一点空间，从这里重新开始。"
      ],
      quotes: [
        "小小的一步，也能带你向前。",
        "为好奇心留一点空白。",
        "慢慢前进，也是在前进。",
        "此刻，你可以重新开始。",
        "让安静的时光也有意义。",
        "找到属于自己的节奏。"
      ]
    }
  };

  function getLanguage(language) {
    return content[language] || content.en;
  }

  function segmentText(text) {
    if (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function") {
      const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
      return Array.from(segmenter.segment(text), function (item) { return item.segment; });
    }
    return Array.from(text);
  }

  function getTextUnit(language) {
    return getLanguage(language).spaced ? "words" : "characters";
  }

  function generateText(language, kind, amount, versions) {
    const data = getLanguage(language);
    const count = Math.max(1, Math.floor(Number(amount) || 1));
    const enabledVersions = Object.assign({ text: true, symbols: false, number: false }, versions || {});
    const parts = [];
    const activeAddons = Number(enabledVersions.number) + Number(enabledVersions.symbols);
    const addonCount = enabledVersions.text
      ? Math.max(3, Math.min(18, Math.ceil(count / 8)))
      : Math.max(1, Math.ceil(count / Math.max(1, activeAddons)));

    if (enabledVersions.text && kind === "random") {
      const words = [];
      if (data.spaced) {
        for (let index = 0; index < count; index += 1) {
          words.push(data.words[Math.floor(Math.random() * data.words.length)]);
        }
      } else {
        let generatedCharacters = 0;
        while (generatedCharacters < count) {
          const word = data.words[Math.floor(Math.random() * data.words.length)];
          words.push(word);
          generatedCharacters += segmentText(word).length;
        }
      }
      parts.push(words.join(data.spaced ? " " : ""));
    } else if (enabledVersions.text) {
      const phrases = kind === "quotes" ? data.quotes : data.sentences;
      const separator = data.spaced ? " " : "";
      const phrasesToUse = [];
      let currentUnits = 0;
      let attempts = 0;

      while (currentUnits < count && attempts < count * 3 + 10) {
        const phrase = phrases[Math.floor(Math.random() * phrases.length)];
        phrasesToUse.push(phrase);
        currentUnits += data.spaced
          ? phrase.trim().split(/\s+/).length
          : segmentText(phrase).length;
        attempts += 1;
      }

      parts.push(phrasesToUse.join(separator));
    }

    if (enabledVersions.number) {
      let digits = "";
      for (let index = 0; index < addonCount; index += 1) {
        digits += String(Math.floor(Math.random() * 10));
      }
      parts.push(digits);
    }

    if (enabledVersions.symbols) {
      const symbolSet = "!@#$%&*?";
      let symbols = "";
      for (let index = 0; index < addonCount; index += 1) {
        symbols += symbolSet[index % symbolSet.length];
      }
      parts.push(symbols);
    }

    return parts.filter(Boolean).join(" ");
  }

  function appendText(currentText, extraText, language) {
    if (!currentText) return extraText;
    if (!extraText) return currentText;
    return currentText + (getLanguage(language).spaced ? " " : "") + extraText;
  }

  function getMetrics(target, typed, elapsedMilliseconds) {
    const targetChars = segmentText(target);
    const typedChars = segmentText(typed);
    let correct = 0;

    for (let index = 0; index < typedChars.length; index += 1) {
      if (targetChars[index] !== undefined &&
          targetChars[index].normalize("NFC") === typedChars[index].normalize("NFC")) {
        correct += 1;
      }
    }

    const elapsedMinutes = Math.max(0, elapsedMilliseconds) / 60000;
    return {
      correct: correct,
      errors: typedChars.length - correct,
      accuracy: typedChars.length === 0 ? 100 : (correct / typedChars.length) * 100,
      wpm: elapsedMinutes === 0 ? 0 : (correct / 5) / elapsedMinutes,
      typedCount: typedChars.length,
      targetCount: targetChars.length,
      complete: typedChars.length >= targetChars.length
    };
  }

  root.CalmerTypeEngine = Object.freeze({
    appendText: appendText,
    generateText: generateText,
    getMetrics: getMetrics,
    getTextUnit: getTextUnit,
    segmentText: segmentText
  });
}(window));
