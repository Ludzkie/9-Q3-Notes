    window.initializeLanguagePractice = function () {
    if (window.languagePracticeInitialized) return;
    window.languagePracticeInitialized = true;

    const CHAR_BANK = {
        hiragana: [
            { char: "あ", romaji: ["a"] }, { char: "い", romaji: ["i"] }, { char: "う", romaji: ["u"] }, { char: "え", romaji: ["e"] }, { char: "お", romaji: ["o"] },
            { char: "か", romaji: ["ka"] }, { char: "き", romaji: ["ki"] }, { char: "く", romaji: ["ku"] }, { char: "け", romaji: ["ke"] }, { char: "こ", romaji: ["ko"] },
            { char: "さ", romaji: ["sa"] }, { char: "し", romaji: ["shi", "si"] }, { char: "す", romaji: ["su"] }, { char: "せ", romaji: ["se"] }, { char: "そ", romaji: ["so"] },
            { char: "た", romaji: ["ta"] }, { char: "ち", romaji: ["chi", "ti"] }, { char: "つ", romaji: ["tsu", "tu"] }, { char: "て", romaji: ["te"] }, { char: "と", romaji: ["to"] },
            { char: "な", romaji: ["na"] }, { char: "に", romaji: ["ni"] }, { char: "ぬ", romaji: ["nu"] }, { char: "ね", romaji: ["ne"] }, { char: "の", romaji: ["no"] },
            { char: "は", romaji: ["ha", "wa"] }, { char: "ひ", romaji: ["hi"] }, { char: "ふ", romaji: ["fu", "hu"] }, { char: "へ", romaji: ["he", "e"] }, { char: "ほ", romaji: ["ho"] },
            { char: "ま", romaji: ["ma"] }, { char: "み", romaji: ["mi"] }, { char: "む", romaji: ["mu"] }, { char: "め", romaji: ["me"] }, { char: "も", romaji: ["mo"] },
            { char: "や", romaji: ["ya"] }, { char: "ゆ", romaji: ["yu"] }, { char: "よ", romaji: ["yo"] },
            { char: "ら", romaji: ["ra"] }, { char: "り", romaji: ["ri"] }, { char: "る", romaji: ["ru"] }, { char: "れ", romaji: ["re"] }, { char: "ろ", romaji: ["ro"] },
            { char: "わ", romaji: ["wa"] }, { char: "を", romaji: ["wo", "o"] }, { char: "ん", romaji: ["n", "nn"] }
        ],
        katakana: [
            { char: "ア", romaji: ["a"] }, { char: "イ", romaji: ["i"] }, { char: "ウ", romaji: ["u"] }, { char: "エ", romaji: ["e"] }, { char: "オ", romaji: ["o"] },
            { char: "カ", romaji: ["ka"] }, { char: "キ", romaji: ["ki"] }, { char: "ク", romaji: ["ku"] }, { char: "ケ", romaji: ["ke"] }, { char: "コ", romaji: ["ko"] },
            { char: "サ", romaji: ["sa"] }, { char: "シ", romaji: ["shi", "si"] }, { char: "ス", romaji: ["su"] }, { char: "セ", romaji: ["se"] }, { char: "ソ", romaji: ["so"] },
            { char: "タ", romaji: ["ta"] }, { char: "チ", romaji: ["chi", "ti"] }, { char: "ツ", romaji: ["tsu", "tu"] }, { char: "テ", romaji: ["te"] }, { char: "ト", romaji: ["to"] },
            { char: "ナ", romaji: ["na"] }, { char: "ニ", romaji: ["ni"] }, { char: "ヌ", romaji: ["nu"] }, { char: "ネ", romaji: ["ne"] }, { char: "ノ", romaji: ["no"] },
            { char: "ハ", romaji: ["ha"] }, { char: "ヒ", romaji: ["hi"] }, { char: "フ", romaji: ["fu", "hu"] }, { char: "ヘ", romaji: ["he"] }, { char: "ホ", romaji: ["ho"] },
            { char: "マ", romaji: ["ma"] }, { char: "ミ", romaji: ["mi"] }, { char: "ム", romaji: ["mu"] }, { char: "メ", romaji: ["me"] }, { char: "モ", romaji: ["mo"] },
            { char: "ヤ", romaji: ["ya"] }, { char: "ユ", romaji: ["yu"] }, { char: "ヨ", romaji: ["yo"] },
            { char: "ラ", romaji: ["ra"] }, { char: "リ", romaji: ["ri"] }, { char: "ル", romaji: ["ru"] }, { char: "レ", romaji: ["re"] }, { char: "ロ", romaji: ["ro"] },
            { char: "ワ", romaji: ["wa"] }, { char: "ヲ", romaji: ["wo", "o"] }, { char: "ン", romaji: ["n", "nn"] }
        ],
        dakuten: [
            { char: "が", romaji: ["ga"] }, { char: "ぎ", romaji: ["gi"] }, { char: "ぐ", romaji: ["gu"] }, { char: "げ", romaji: ["ge"] }, { char: "ご", romaji: ["go"] },
            { char: "ざ", romaji: ["za"] }, { char: "じ", romaji: ["ji", "zi"] }, { char: "ず", romaji: ["zu"] }, { char: "ぜ", romaji: ["ze"] }, { char: "ぞ", romaji: ["zo"] },
            { char: "だ", romaji: ["da"] }, { char: "ぢ", romaji: ["ji", "di"] }, { char: "づ", romaji: ["zu", "du"] }, { char: "で", romaji: ["de"] }, { char: "ど", romaji: ["do"] },
            { char: "ば", romaji: ["ba"] }, { char: "び", romaji: ["bi"] }, { char: "ぶ", romaji: ["bu"] }, { char: "べ", romaji: ["be"] }, { char: "ぼ", romaji: ["bo"] },
            { char: "ぱ", romaji: ["pa"] }, { char: "ぴ", romaji: ["pi"] }, { char: "ぷ", romaji: ["pu"] }, { char: "ぺ", romaji: ["pe"] }, { char: "ぽ", romaji: ["po"] },
            { char: "ガ", romaji: ["ga"] }, { char: "ギ", romaji: ["gi"] }, { char: "グ", romaji: ["gu"] }, { char: "ゲ", romaji: ["ge"] }, { char: "ゴ", romaji: ["go"] },
            { char: "ザ", romaji: ["za"] }, { char: "ジ", romaji: ["ji", "zi"] }, { char: "ズ", romaji: ["zu"] }, { char: "ゼ", romaji: ["ze"] }, { char: "ゾ", romaji: ["zo"] },
            { char: "ダ", romaji: ["da"] }, { char: "デ", romaji: ["de"] }, { char: "ド", romaji: ["do"] },
            { char: "バ", romaji: ["ba"] }, { char: "ビ", romaji: ["bi"] }, { char: "ブ", romaji: ["bu"] }, { char: "ベ", romaji: ["be"] }, { char: "ボ", romaji: ["bo"] },
            { char: "パ", romaji: ["pa"] }, { char: "ピ", romaji: ["pi"] }, { char: "プ", romaji: ["pu"] }, { char: "ペ", romaji: ["pe"] }, { char: "ポ", romaji: ["po"] }
        ],
        kanji: [
            { char: "一", romaji: ["ichi", "hito"], hint: "One" },
            { char: "二", romaji: ["ni", "futa"], hint: "Two" },
            { char: "三", romaji: ["san", "mi"], hint: "Three" },
            { char: "四", romaji: ["yon", "shi", "yo"], hint: "Four" },
            { char: "五", romaji: ["go", "itsu"], hint: "Five" },
            { char: "六", romaji: ["roku", "mu"], hint: "Six" },
            { char: "七", romaji: ["nana", "shichi"], hint: "Seven" },
            { char: "八", romaji: ["hachi", "ya"], hint: "Eight" },
            { char: "九", romaji: ["kyuu", "kyu", "ku", "kokono"], hint: "Nine" },
            { char: "十", romaji: ["juu", "ju", "too"], hint: "Ten" },
            { char: "百", romaji: ["hyaku"], hint: "Hundred" },
            { char: "日", romaji: ["hi", "bi", "nichi", "jitsu"], hint: "Day / Sun" },
            { char: "月", romaji: ["tsuki", "getsu", "gatsu"], hint: "Month / Moon" },
            { char: "年", romaji: ["toshi", "nen"], hint: "Year" },
            { char: "時", romaji: ["toki", "ji"], hint: "Time / Hour" },
            { char: "火", romaji: ["hi", "ka"], hint: "Fire" },
            { char: "水", romaji: ["mizu", "sui"], hint: "Water" },
            { char: "木", romaji: ["ki", "moku", "boku"], hint: "Tree / Wood" },
            { char: "金", romaji: ["kane", "kin"], hint: "Gold / Money" },
            { char: "土", romaji: ["tsuchi", "do", "to"], hint: "Soil / Earth" },
            { char: "山", romaji: ["yama", "san"], hint: "Mountain" },
            { char: "川", romaji: ["kawa", "sen"], hint: "River" },
            { char: "人", romaji: ["hito", "jin", "nin"], hint: "Person" },
            { char: "男", romaji: ["otoko", "dan"], hint: "Man / Male" },
            { char: "女", romaji: ["onna", "jo"], hint: "Woman / Female" },
            { char: "子", romaji: ["ko", "shi"], hint: "Child" },
            { char: "学", romaji: ["gaku", "manabu"], hint: "Study / Learning" },
            { char: "校", romaji: ["kou", "ko"], hint: "School" },
            { char: "生", romaji: ["sei", "shou", "ikiru", "umareru"], hint: "Life / Student" },
            { char: "先", romaji: ["saki", "sen"], hint: "Previous / Ahead" },
            { char: "大", romaji: ["dai", "tai", "ookii"], hint: "Big / Large" },
            { char: "小", romaji: ["shou", "chiisai"], hint: "Small / Little" },
            { char: "中", romaji: ["naka", "chuu", "chu"], hint: "Inside / Middle" },
            { char: "上", romaji: ["ue", "jou", "agaru"], hint: "Up / Above" },
            { char: "下", romaji: ["shita", "ka", "ge", "sagaru"], hint: "Down / Below" },
            { char: "本", romaji: ["hon", "moto"], hint: "Book / Origin" },
            { char: "語", romaji: ["go", "kataru"], hint: "Language / Word" }
        ]
    };

    const chkHiragana = document.getElementById("chk-hiragana");
    const chkKatakana = document.getElementById("chk-katakana");
    const chkDakuten  = document.getElementById("chk-dakuten");
    const chkKanji    = document.getElementById("chk-kanji");

    const targetCharEl = document.getElementById("target-char");
    const targetTypeEl = document.getElementById("target-type");
    const inputEl      = document.getElementById("romaji-input");
    const feedbackEl   = document.getElementById("feedback-msg");
    const statsEl      = document.getElementById("stats-msg");

    let currentItem = null;
    let correctCount = 0;
    let totalCount = 0;
    let awaitingNext = false;

    function getActivePool() {
        let pool = [];
        if (chkHiragana.checked) pool.push(...CHAR_BANK.hiragana.map(x => ({ ...x, label: "Hiragana" })));
        if (chkKatakana.checked) pool.push(...CHAR_BANK.katakana.map(x => ({ ...x, label: "Katakana" })));
        if (chkDakuten.checked)  pool.push(...CHAR_BANK.dakuten.map(x => ({ ...x, label: "Dakuten / Handakuten" })));
        if (chkKanji.checked)    pool.push(...CHAR_BANK.kanji.map(x => ({ ...x, label: `Kanji (${x.hint})` })));
        return pool;
    }

    function nextCharacter() {
        const pool = getActivePool();
        if (pool.length === 0) {
            targetCharEl.textContent = "—";
            targetTypeEl.textContent = "Check at least one character set above!";
            currentItem = null;
            return;
        }
        let next = pool[Math.floor(Math.random() * pool.length)];
        if (pool.length > 1 && currentItem && next.char === currentItem.char) {
            next = pool[(pool.indexOf(next) + 1) % pool.length];
        }
        currentItem = next;
        targetCharEl.textContent = currentItem.char;
        targetTypeEl.textContent = currentItem.label;
        inputEl.value = "";
        feedbackEl.textContent = "";
        awaitingNext = false;
        if (document.getElementById("lesson7").classList.contains("is-active")) {
            inputEl.focus();
        }
    }

    function updateStats() {
        statsEl.textContent = `Correct: ${correctCount} / ${totalCount}`;
    }

    function checkAnswer() {
        if (!currentItem) return;
        if (awaitingNext) {
            nextCharacter();
            return;
        }
        const guess = inputEl.value.trim().toLowerCase();
        if (!guess) return;

        totalCount++;
        if (currentItem.romaji.includes(guess)) {
            correctCount++;
            feedbackEl.style.color = "limegreen";
            feedbackEl.textContent = `Correct! (${currentItem.romaji.join(" / ")})`;
            updateStats();
            setTimeout(nextCharacter, 650);
        } else {
            awaitingNext = true;
            feedbackEl.style.color = "crimson";
            feedbackEl.textContent = `Incorrect — "${currentItem.char}" is read as: ${currentItem.romaji.join(" / ")} (Press Enter or Skip for next)`;
            updateStats();
        }
    }

    document.getElementById("btn-check").addEventListener("click", checkAnswer);
    document.getElementById("btn-skip").addEventListener("click", () => {
        nextCharacter();
    });

    inputEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter") checkAnswer();
    });

    [chkHiragana, chkKatakana, chkDakuten, chkKanji].forEach(chk => {
        chk.addEventListener("change", () => {
            if (getActivePool().length === 0) chk.checked = true;
            nextCharacter();
        });
    });

    nextCharacter();
    };



