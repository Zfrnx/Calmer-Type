(function (root) {
  "use strict";

  const content = {
    en: {
      spaced: true,
      words: "breathe gentle morning quiet moment wander soft little light open window warmth settle curious steady bloom listen pause easy glow kindness wonder slow river blue sky thoughtful pages rest begin rain balance meadow drift calm focus candle cloud cozy creek dawn daydream fern field fresh garden golden grateful hillside home inhale leaf linen moon moss nest ocean pebble peaceful pine pocket porch reflection ripple shelter silver sky stillness stone sunrise sunset tender thoughtful tide valley velvet water wildflower wind".split(" "),
      sentences: [
        "Take a slow breath and let your focus settle.",
        "A quiet moment can make room for a brighter thought.",
        "Let your hands find their own comfortable rhythm.",
        "There is no hurry here, just one word at a time.",
        "The morning light wandered softly across the room.",
        "Small pauses help the mind feel open and clear.",
        "Follow the gentle sound of rain beyond the window.",
        "Give yourself a little space to begin again.",
        "A warm cup rests beside the open book.",
        "The clouds drift slowly over the quiet hills.",
        "Notice how the light changes throughout the day.",
        "Each small breath brings you back to this moment.",
        "A soft breeze moves through the garden.",
        "There is beauty in taking the longer path.",
        "Let your thoughts pass like leaves on a stream.",
        "The evening settles gently around the house.",
        "You have time to find the words that fit.",
        "A new page holds room for a fresh beginning.",
        "The world feels softer when you pause to listen.",
        "Carry a little calm with you as you go."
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
      words: "napas tenang pagi hening momen jelajah lembut kecil cahaya jendela hangat nyaman ingin stabil tumbuh dengar jeda mudah sinar kebaikan kagum lambat sungai langit pikiran halaman istirahat mulai hujan seimbang padang hanyut damai fokus embun senja angin awan bunga daun teduh langkah cerita kebun laut pasir batu matahari bulan bintang aroma hangat rumah pelan ruang rasa harapan senyum perjalanan warna bening cerah nyaman".split(" "),
      sentences: [
        "Tarik napas perlahan dan biarkan pikiranmu tenang.",
        "Momen yang hening memberi ruang untuk hal baru.",
        "Biarkan jemarimu menemukan iramanya sendiri.",
        "Tak perlu terburu-buru, satu kata demi satu kata.",
        "Cahaya pagi menyelinap lembut ke dalam ruangan.",
        "Jeda kecil membantu pikiran terasa lebih jernih.",
        "Dengarkan suara hujan di balik jendela.",
        "Beri dirimu ruang untuk memulai kembali.",
        "Secangkir teh hangat menemani halaman yang terbuka.",
        "Awan bergerak perlahan di atas bukit yang tenang.",
        "Perhatikan perubahan cahaya sepanjang hari.",
        "Setiap tarikan napas membawamu kembali ke saat ini.",
        "Angin lembut menyentuh bunga di halaman.",
        "Ada keindahan dalam perjalanan yang lebih santai.",
        "Biarkan pikiran berlalu seperti daun di sungai.",
        "Malam tiba dengan tenang di sekitar rumah.",
        "Kamu punya waktu untuk menemukan kata yang tepat.",
        "Halaman baru selalu memberi ruang untuk memulai.",
        "Dunia terasa lebih lembut saat kamu berhenti sejenak.",
        "Bawa sedikit ketenangan ke mana pun kamu pergi."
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
      words: ["朝", "静けさ", "呼吸", "窓辺", "ひかり", "小道", "雨音", "余白", "やさしさ", "青空", "木漏れ日", "休息", "好奇心", "ゆっくり", "散歩", "そよ風", "心", "穏やか", "小さな", "森", "花", "波", "旅", "時間", "夕暮れ", "雲", "草花", "小川", "木々", "星空", "ぬくもり", "遠く", "景色", "香り", "手紙", "まどろみ", "陽だまり", "水面", "風景", "新しい", "道", "希望"],
      sentences: [
        "ゆっくり息を吸って、気持ちを整えましょう。",
        "静かな時間が、新しい考えを運んできます。",
        "指先に自分らしいリズムを見つけましょう。",
        "急がなくても大丈夫。一文字ずつ進みましょう。",
        "朝の光が部屋の中をやさしく照らします。",
        "小さな休憩で、心に余白が生まれます。",
        "窓の向こうから雨の音が聞こえてきます。",
        "ここからまた始めてもいいのです。",
        "温かいお茶と開いた本がそばにあります。",
        "雲が静かな丘の上をゆっくり流れます。",
        "一日の中で変わっていく光を感じましょう。",
        "ひと息ごとに、今この瞬間へ戻れます。",
        "やわらかな風が庭を通り抜けます。",
        "遠回りの道にも、小さな美しさがあります。",
        "思いを川を流れる葉のように見送りましょう。",
        "夕暮れが家のまわりをやさしく包みます。",
        "自分に合う言葉を探す時間はあります。",
        "新しいページから、また始められます。",
        "耳を澄ませば、世界が少しやわらかくなります。",
        "穏やかな気持ちを持って出かけましょう。"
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
      words: ["清晨", "安静", "呼吸", "窗边", "微光", "小路", "雨声", "留白", "温柔", "蓝天", "树影", "休息", "好奇", "慢慢", "散步", "微风", "心情", "平和", "小小", "森林", "花朵", "海浪", "旅程", "时光", "黄昏", "云朵", "草地", "溪流", "树木", "星空", "温暖", "远方", "风景", "香气", "信笺", "阳光", "水面", "希望", "新路", "宁静"],
      sentences: [
        "慢慢吸一口气，让心情安静下来。",
        "安静的片刻会带来新的想法。",
        "让手指找到属于自己的节奏。",
        "不用着急，一个字一个字地向前。",
        "清晨的阳光温柔地照进房间。",
        "短暂的休息能让思绪更加清晰。",
        "窗外传来细细的雨声。",
        "给自己一点空间，从这里重新开始。",
        "一杯热茶静静地放在书页旁。",
        "云朵缓缓飘过安静的山丘。",
        "感受阳光在一天之中的变化。",
        "每一次呼吸都让你回到此刻。",
        "微风轻轻吹过花园。",
        "慢一点走，也能发现沿途的美好。",
        "让思绪像溪流上的叶子一样经过。",
        "夜色温柔地笼罩着房间。",
        "你有时间找到最合适的词语。",
        "新的一页总能留出重新开始的空间。",
        "停下来听一听，世界也变得柔和。",
        "带着一点平静继续前行。"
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

  function createVariedPicker(items) {
    const entries = Array.from(new Set(items));
    let remaining = [];
    let previous;

    return function () {
      if (remaining.length === 0) {
        remaining = entries.slice();
        for (let index = remaining.length - 1; index > 0; index -= 1) {
          const swapIndex = Math.floor(Math.random() * (index + 1));
          const item = remaining[index];
          remaining[index] = remaining[swapIndex];
          remaining[swapIndex] = item;
        }

        if (remaining.length > 1 && remaining[remaining.length - 1] === previous) {
          const item = remaining[0];
          remaining[0] = remaining[remaining.length - 1];
          remaining[remaining.length - 1] = item;
        }
      }

      previous = remaining.pop();
      return previous;
    };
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
      const pickWord = createVariedPicker(data.words);
      if (data.spaced) {
        for (let index = 0; index < count; index += 1) {
          words.push(pickWord());
        }
      } else {
        let generatedCharacters = 0;
        while (generatedCharacters < count) {
          const word = pickWord();
          words.push(word);
          generatedCharacters += segmentText(word).length;
        }
      }
      parts.push(words.join(data.spaced ? " " : ""));
    } else if (enabledVersions.text) {
      const phrases = kind === "quotes" ? data.quotes : data.sentences;
      const separator = data.spaced ? " " : "";
      const phrasesToUse = [];
      const pickPhrase = createVariedPicker(phrases);
      let currentUnits = 0;

      while (currentUnits < count) {
        const phrase = pickPhrase();
        phrasesToUse.push(phrase);
        currentUnits += data.spaced
          ? phrase.trim().split(/\s+/).length
          : segmentText(phrase).length;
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
      const pickSymbol = createVariedPicker("!@#$%&*?".split(""));
      let symbols = "";
      for (let index = 0; index < addonCount; index += 1) {
        symbols += pickSymbol();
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
