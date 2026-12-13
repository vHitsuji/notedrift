const TEXT = {
  fr: {
    play: "Lecture", pause: "Pause", speed: n => `Vitesse : ${n} notes / min`, set: "Réglages", clefs: "Clés",
    acc: "Altérations", accO: { none: "aucune", sharp: "♯", flat: "♭", both: "♯ et ♭" }, names: "Nom des notes",
    octave: "Afficher le numéro d'octave", bar: "Position de la barre",
    hintPlay: "Nommez chaque note avant la barre : son nom apparaît quand elle la franchit. Touchez la portée ou appuyez sur Espace pour mettre en pause.",
    hintPick: "Touchez une note pour l'activer ou la désactiver, puis lancez la lecture.",
    hintNone: "Activez au moins une note pour lancer la lecture.", all: "Tout activer", none: "Tout désactiver",
    zone: { staff: "Dans la portée", below: "Lignes supp. en bas", above: "Lignes supp. en haut" }, group: n => `Octave ${n}`,
    clef: { treble: "Sol", bass: "Fa", alto: "Ut 3ᵉ (alto)", tenor: "Ut 4ᵉ (ténor)" },
    install: "Installer l'appli", ios: "Pour installer l'appli : bouton Partager, puis « Sur l'écran d'accueil ».",
  },
  en: {
    play: "Play", pause: "Pause", speed: n => `Speed: ${n} notes / min`, set: "Settings", clefs: "Clefs",
    acc: "Accidentals", accO: { none: "none", sharp: "♯", flat: "♭", both: "♯ and ♭" }, names: "Note names",
    octave: "Show octave numbers", bar: "Bar position",
    hintPlay: "Name each note before the bar: its name appears once it crosses. Tap the staff or press Space to pause.",
    hintPick: "Tap a note to turn it on or off, then press play.",
    hintNone: "Turn on at least one note to play.", all: "Turn all on", none: "Turn all off",
    zone: { staff: "In the staff", below: "Ledger lines below", above: "Ledger lines above" }, group: n => `Octave ${n}`,
    clef: { treble: "Treble", bass: "Bass", alto: "Alto (C)", tenor: "Tenor (C)" },
    install: "Install the app", ios: "To install the app: Share button, then “Add to Home Screen”.",
  },
  ja: {
    play: "再生", pause: "一時停止", speed: n => `速さ：1分に ${n} 音`, set: "設定", clefs: "音部記号",
    acc: "変化記号", accO: { none: "なし", sharp: "♯", flat: "♭", both: "♯ と ♭" }, names: "音名の表記",
    octave: "オクターブ番号を表示", bar: "縦線の位置",
    hintPlay: "縦線を越える前に音名を答えましょう。越えると名前が出ます。五線をタップ、またはスペースキーで一時停止。",
    hintPick: "音符をタップしてオン・オフを選び、再生してください。",
    hintNone: "再生するには、音符を1つ以上オンにしてください。", all: "すべてオン", none: "すべてオフ",
    zone: { staff: "五線の中", below: "下の加線", above: "上の加線" }, group: n => `オクターブ ${n}`,
    clef: { treble: "ト音", bass: "ヘ音", alto: "ハ音（アルト）", tenor: "ハ音（テノール）" },
    install: "アプリをインストール", ios: "インストール：共有ボタン →「ホーム画面に追加」。",
  },
};
export const lang = (navigator.languages || [navigator.language]).map(l => l.slice(0, 2)).find(l => TEXT[l]) || "en";
export const T = TEXT[lang];
