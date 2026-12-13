/**
 * FONKSİYON FABRİKASI — 9. Sınıf Pedagojik Soru Havuzu
 * 4 Kategori, kolay-orta seviye, tek adımlı (ve 1 adet basit birleşik final sorusu)
 */
window.FF = window.FF || {};

window.FF.CATEGORIES = {
  temel: { id: "temel", label: "Temel Kavramlar", color: "#8b5cf6" },
  matematik: { id: "matematik", label: "Matematik & İstatistik", color: "#0ea5e9" },
  metin: { id: "metin", label: "Dizi / Metin", color: "#ec4899" },
  donusturme: { id: "donusturme", label: "Dönüştürme & Yardımcı", color: "#f59e0b" }
};

window.FF.QUESTIONS = [
  // ======================== 1. TEMEL KAVRAMLAR (4 SORU) ========================
  {
    id: "t1",
    category: "temel",
    machineName: "FONKSİYON",
    machineIcon: "⚙️",
    machineRole: "Hazır İşlem Makinesi",
    inputDisplay: "Girdi → İşlem",
    expressionDisplay: "Fonksiyon(Girdi)",
    capsuleOutput: "Hazır İşlem",
    questionText: "Programlamada bir 'Fonksiyon' ne işe yarar?",
    options: [
      "Belirli bir işi yapan hazır işlem kümesidir",
      "Sadece bilgisayarı kapatmaya yarayan düğmedir",
      "Ekranın parlaklığını artıran donanım parçasıdır",
      "Dosyaları kalıcı olarak silen bir klasördür"
    ],
    correctAnswer: "Belirli bir işi yapan hazır işlem kümesidir",
    explanation: "Fonksiyonlar tıpkı fabrika makineleri gibidir; belirli bir işi yapan hazır işlem kümeleridir!"
  },
  {
    id: "t2",
    category: "temel",
    machineName: "PARAMETRE",
    machineIcon: "📥",
    machineRole: "Girdi Hunisi",
    inputDisplay: "16",
    expressionDisplay: "Sqrt( 16 )",
    capsuleOutput: "Parametre",
    questionText: "Sqrt(16) ifadesinde parantez içindeki 16 değerine ne ad verilir?",
    options: [
      "Parametre",
      "Değişken Adı",
      "Çıktı Kutusu",
      "İşlem İşareti"
    ],
    correctAnswer: "Parametre",
    explanation: "Fonksiyon makinesinin içine parantezle gönderilen girdiye (burada 16) Parametre denir!"
  },
  {
    id: "t3",
    category: "temel",
    machineName: "MAKİNE ADI",
    machineIcon: "🏷️",
    machineRole: "Fonksiyon Etiketi",
    inputDisplay: "-6",
    expressionDisplay: "Abs(-6)",
    capsuleOutput: "Abs",
    questionText: "Abs(-6) ifadesinde çalışan makinenin (fonksiyonun) adı nedir?",
    options: [
      "Abs",
      "-6",
      "Parantez",
      "6"
    ],
    correctAnswer: "Abs",
    explanation: "Parantezden hemen önce yazan isim fonksiyonun adıdır; burada makinemizin adı Abs'tir!"
  },
  {
    id: "t4",
    category: "temel",
    machineName: "DEĞİŞKEN",
    machineIcon: "🛡️",
    machineRole: "Güvenli Kopya",
    inputDisplay: "x = 16",
    expressionDisplay: "Sqrt(x)",
    capsuleOutput: "Değiştirmez",
    questionText: "Bir fonksiyon, içine gönderilen değişkenin (örneğin x) orijinal değerini değiştirir mi?",
    options: [
      "Değiştirmez, sadece kullanıp sonuç üretir",
      "Değişkenin değerini her zaman 0 yapar",
      "Değişkeni hafızadan tamamen siler",
      "Değişkeni her zaman 2 katına çıkarır"
    ],
    correctAnswer: "Değiştirmez, sadece kullanıp sonuç üretir",
    explanation: "Fonksiyonlar gönderilen değişkenin kendi değerini değiştirmez; sadece o değeri kullanarak yeni bir sonuç üretir!"
  },

  // ======================== 2. MATEMATİKSEL & İSTATİSTİKSEL (10 SORU) ========================
  {
    id: "m1",
    category: "matematik",
    machineName: "SQRT",
    machineIcon: "√",
    machineRole: "Karekök Makinesi",
    inputDisplay: "16",
    expressionDisplay: "Sqrt(16)",
    capsuleOutput: "4",
    questionText: "Karekök makinesine 16 girdi! Çıktı borusundan hangi sonuç çıkar?",
    options: ["4", "8", "32", "2"],
    correctAnswer: "4",
    explanation: "Sqrt(16) karekök makinesidir; 4 × 4 = 16 olduğu için dışarı 4 çıkarır!"
  },
  {
    id: "m2",
    category: "matematik",
    machineName: "SQRT",
    machineIcon: "√",
    machineRole: "Karekök Makinesi",
    inputDisplay: "25",
    expressionDisplay: "Sqrt(25)",
    capsuleOutput: "5",
    questionText: "Sqrt(25) makinesi çalıştırıldığında çıktı kapsülünde ne yazar?",
    options: ["5", "12.5", "50", "10"],
    correctAnswer: "5",
    explanation: "Sqrt(25) sayının karekökünü bulur; 5 × 5 = 25 olduğu için sonuç 5'tir!"
  },
  {
    id: "m3",
    category: "matematik",
    machineName: "ABS",
    machineIcon: "|x|",
    machineRole: "Mutlak Değer Makinesi",
    inputDisplay: "-6",
    expressionDisplay: "Abs(-6)",
    capsuleOutput: "6",
    questionText: "Mutlak değer makinesine -6 düştü! Çıktı kutusunda hangi sayı oluşur?",
    options: ["6", "-6", "0", "36"],
    correctAnswer: "6",
    explanation: "Abs(-6) mutlak değer makinesidir; eksi işaretini kaldırır ve dışarı 6 çıkarır!"
  },
  {
    id: "m4",
    category: "matematik",
    machineName: "ABS",
    machineIcon: "|x|",
    machineRole: "Mutlak Değer Makinesi",
    inputDisplay: "-15",
    expressionDisplay: "Abs(-15)",
    capsuleOutput: "15",
    questionText: "Abs(-15) makinesi çalıştırıldığında dışarı hangi sonuç çıkar?",
    options: ["15", "-15", "1.5", "5"],
    correctAnswer: "15",
    explanation: "Abs(-15) negatif işareti pozitife çevirir; sonuç 15 olur!"
  },
  {
    id: "m5",
    category: "matematik",
    machineName: "INTEGER",
    machineIcon: "🔪",
    machineRole: "Tam Kısım Makinesi",
    inputDisplay: "6.7689",
    expressionDisplay: "Integer(6.7689)",
    capsuleOutput: "6",
    questionText: "Integer(6.7689) makinesi ondalık kısmı atar. Çıktı ne olur?",
    options: ["6", "7", "6.8", "67689"],
    correctAnswer: "6",
    explanation: "Integer(6.7689) yuvarlama yapmaz! Sadece noktadan önceki tam kısmı (6) alır."
  },
  {
    id: "m6",
    category: "matematik",
    machineName: "INTEGER",
    machineIcon: "🔪",
    machineRole: "Tam Kısım Makinesi",
    inputDisplay: "9.85",
    expressionDisplay: "Integer(9.85)",
    capsuleOutput: "9",
    questionText: "Dikkat! Integer(9.85) makinesi dışarı hangi sonucu verir?",
    options: ["9", "10", "9.9", "85"],
    correctAnswer: "9",
    explanation: "Integer(9.85) asla yukarı yuvarlamaz; .85 kısmını kesip atar ve dışarı 9 çıkarır!"
  },
  {
    id: "m7",
    category: "matematik",
    machineName: "RANDOM",
    machineIcon: "🎲",
    machineRole: "Rastgele Sayı Makinesi",
    inputDisplay: "Girdisiz 🎲",
    expressionDisplay: "Random",
    capsuleOutput: "0.6783456",
    questionText: "Random makinesi çalıştırıldığında aşağıdakilerden hangisi üretilebilir?",
    options: [
      "0.6783456 (0 ile 1 arası sayı)",
      "150 (100'den büyük tam sayı)",
      "-42 (Negatif bir sayı)",
      "\"Merhaba\" (Metin ifadesi)"
    ],
    correctAnswer: "0.6783456 (0 ile 1 arası sayı)",
    explanation: "Random makinesi her çalıştığında 0 ile 1 arasında (örneğin 0.6783456 gibi) rastgele ondalık sayı üretir!"
  },
  {
    id: "m8",
    category: "matematik",
    machineName: "SUM",
    machineIcon: "➕",
    machineRole: "Toplama Makinesi",
    inputDisplay: "3, 5, 8",
    expressionDisplay: "Sum(3, 5, 8)",
    capsuleOutput: "16",
    questionText: "Sum(3, 5, 8) toplama makinesinden hangi kapsül çıkar?",
    options: ["16", "15", "8", "120"],
    correctAnswer: "16",
    explanation: "Sum(3, 5, 8) içine gelen tüm sayıları toplar: 3 + 5 + 8 = 16!"
  },
  {
    id: "m9",
    category: "matematik",
    machineName: "AVERAGE",
    machineIcon: "⚖️",
    machineRole: "Ortalama Makinesi",
    inputDisplay: "12, 24, 6",
    expressionDisplay: "Average(12, 24, 6)",
    capsuleOutput: "14",
    questionText: "Average(12, 24, 6) ortalama makinesi dışarı hangi sayıyı çıkarır?",
    options: ["14", "42", "12", "18"],
    correctAnswer: "14",
    explanation: "Average(12, 24, 6) sayıları toplayıp adedine böler: (12 + 24 + 6) / 3 = 42 / 3 = 14!"
  },
  {
    id: "m10",
    category: "matematik",
    machineName: "AVERAGE",
    machineIcon: "⚖️",
    machineRole: "Ortalama Makinesi",
    inputDisplay: "10, 20, 30",
    expressionDisplay: "Average(10, 20, 30)",
    capsuleOutput: "20",
    questionText: "Average(10, 20, 30) makinesinin ürettiği sonuç nedir?",
    options: ["20", "60", "30", "15"],
    correctAnswer: "20",
    explanation: "Average(10, 20, 30) aritmetik ortalama alır: (10 + 20 + 30) / 3 = 20!"
  },

  // ======================== 3. DİZİ / METİN MAKİNELERİ (7 SORU) ========================
  {
    id: "s1",
    category: "metin",
    machineName: "LENGTH",
    machineIcon: "📏",
    machineRole: "Harf Sayıcı Makine",
    inputDisplay: "\"Yasemin\"",
    expressionDisplay: "Length(\"Yasemin\")",
    capsuleOutput: "7",
    questionText: "Length(\"Yasemin\") harf sayıcı makinesi dışarı hangi sayıyı verir?",
    options: ["7", "6", "8", "5"],
    correctAnswer: "7",
    explanation: "Length(\"Yasemin\") kelimedeki karakterleri tek tek sayar: Y-a-s-e-m-i-n toplam 7 harftir!"
  },
  {
    id: "s2",
    category: "metin",
    machineName: "LENGTH",
    machineIcon: "📏",
    machineRole: "Harf Sayıcı Makine",
    inputDisplay: "\"ANKARA\"",
    expressionDisplay: "Length(\"ANKARA\")",
    capsuleOutput: "6",
    questionText: "Length(\"ANKARA\") makinesi çalıştığında çıktı kutusunda ne yazar?",
    options: ["6", "5", "7", "3"],
    correctAnswer: "6",
    explanation: "Length(\"ANKARA\") kelimenin uzunluğunu ölçer: A-N-K-A-R-A toplam 6 karakterdir!"
  },
  {
    id: "s3",
    category: "metin",
    machineName: "LEFT",
    machineIcon: "✂️",
    machineRole: "Soldan Kesme Makinesi",
    inputDisplay: "\"Yasemin\", 3",
    expressionDisplay: "Left(\"Yasemin\", 3)",
    capsuleOutput: "\"Yas\"",
    questionText: "Left(\"Yasemin\", 3) makinesi metni soldan keserse çıktı ne olur?",
    options: ["\"Yas\"", "\"min\"", "\"Yase\"", "\"sem\""],
    correctAnswer: "\"Yas\"",
    explanation: "Left(\"Yasemin\", 3) metnin en solundan (başından) 3 harf keser ve \"Yas\" çıkarır!"
  },
  {
    id: "s4",
    category: "metin",
    machineName: "LEFT",
    machineIcon: "✂️",
    machineRole: "Soldan Kesme Makinesi",
    inputDisplay: "\"Bilgisayar\", 5",
    expressionDisplay: "Left(\"Bilgisayar\", 5)",
    capsuleOutput: "\"Bilgi\"",
    questionText: "Left(\"Bilgisayar\", 5) makinesinin çıktı bandından ne çıkar?",
    options: ["\"Bilgi\"", "\"sayar\"", "\"Bilg\"", "\"ilgis\""],
    correctAnswer: "\"Bilgi\"",
    explanation: "Left(\"Bilgisayar\", 5) soldan ilk 5 harfi kesip alır: B-i-l-g-i yani \"Bilgi\"!"
  },
  {
    id: "s5",
    category: "metin",
    machineName: "RIGHT",
    machineIcon: "✂️",
    machineRole: "Sağdan Kesme Makinesi",
    inputDisplay: "\"Yasemin\", 4",
    expressionDisplay: "Right(\"Yasemin\", 4)",
    capsuleOutput: "\"emin\"",
    questionText: "Right(\"Yasemin\", 4) makinesi sağdan 4 harf keserse sonuç ne olur?",
    options: ["\"emin\"", "\"Yase\"", "\"min\"", "\"semi\""],
    correctAnswer: "\"emin\"",
    explanation: "Right(\"Yasemin\", 4) metnin en sağından (sonundan) 4 harf keser ve \"emin\" üretir!"
  },
  {
    id: "s6",
    category: "metin",
    machineName: "RIGHT",
    machineIcon: "✂️",
    machineRole: "Sağdan Kesme Makinesi",
    inputDisplay: "\"Türkiye\", 4",
    expressionDisplay: "Right(\"Türkiye\", 4)",
    capsuleOutput: "\"kiye\"",
    questionText: "Right(\"Türkiye\", 4) makinesinden hangi kelime parçası çıkar?",
    options: ["\"kiye\"", "\"Türk\"", "\"iye\"", "\"rkiy\""],
    correctAnswer: "\"kiye\"",
    explanation: "Right(\"Türkiye\", 4) kelimenin sağından 4 harf keser: k-i-y-e yani \"kiye\"!"
  },
  {
    id: "s7",
    category: "metin",
    machineName: "MID",
    machineIcon: "🎯",
    machineRole: "Ortadan Kesme Makinesi",
    inputDisplay: "\"Yasemin\", 3, 3",
    expressionDisplay: "Mid(\"Yasemin\", 3, 3)",
    capsuleOutput: "\"sem\"",
    questionText: "Mid(\"Yasemin\", 3, 3) → 3. harften başla, 3 harf kes! Sonuç nedir?",
    options: ["\"sem\"", "\"Yas\"", "\"emi\"", "\"ase\""],
    correctAnswer: "\"sem\"",
    explanation: "Mid(\"Yasemin\", 3, 3) 3. harf olan 's'den başlayıp 3 harf keser: s-e-m yani \"sem\"!"
  },

  // ======================== 4. DÖNÜŞTÜRME VE YARDIMCI MAKİNELER (5 SORU) ========================
  {
    id: "d1",
    category: "donusturme",
    machineName: "VALUE",
    machineIcon: "🔢",
    machineRole: "Metni Sayıya Çevirici",
    inputDisplay: "\"65.21\"",
    expressionDisplay: "Value(\"65.21\")",
    capsuleOutput: "+65.21",
    questionText: "Value(\"65.21\") makinesi tırnak içindeki metni neye dönüştürür?",
    options: ["+65.21", "\"65.21\"", "65", "5"],
    correctAnswer: "+65.21",
    explanation: "Value(\"65.21\") metin (tırnaklı) veriyi hesap yapılabilen sayısal +65.21 değerine çevirir!"
  },
  {
    id: "d2",
    category: "donusturme",
    machineName: "STRING",
    machineIcon: "🔤",
    machineRole: "Sayıyı Metne Çevirici",
    inputDisplay: "+65.21",
    expressionDisplay: "String(+65.21)",
    capsuleOutput: "\"65.21\"",
    questionText: "String(+65.21) makinesi sayıyı nasıl bir çıktıya dönüştürür?",
    options: ["\"65.21\"", "+65.21", "66", "21"],
    correctAnswer: "\"65.21\"",
    explanation: "String(+65.21) sayısal bir değeri tırnak içindeki metin (\"65.21\") haline çevirir!"
  },
  {
    id: "d3",
    category: "donusturme",
    machineName: "DATE",
    machineIcon: "📅",
    machineRole: "Tarih Makinesi",
    inputDisplay: "Sistem 📅",
    expressionDisplay: "Date",
    capsuleOutput: "Bugünün Tarihi",
    questionText: "Date yardımcı makinesi çalıştırıldığında ekrana ne döndürür?",
    options: [
      "Sistemin o anki tarihini döndürür",
      "Sistemin o anki saatini döndürür",
      "0 ile 1 arasında rastgele sayı döndürür",
      "Metindeki harf sayısını döndürür"
    ],
    correctAnswer: "Sistemin o anki tarihini döndürür",
    explanation: "Date fonksiyonu bilgisayarın/telefonun o anki güncel tarihini (gün/ay/yıl) verir!"
  },
  {
    id: "d4",
    category: "donusturme",
    machineName: "TIME",
    machineIcon: "⏰",
    machineRole: "Saat Makinesi",
    inputDisplay: "Sistem ⏰",
    expressionDisplay: "Time",
    capsuleOutput: "Anlık Saat",
    questionText: "Time yardımcı makinesi çalıştırıldığında ne üretir?",
    options: [
      "Sistemin o anki saatini döndürür",
      "Sistemin o anki tarihini döndürür",
      "İki sayının ortalamasını döndürür",
      "Sayının karekökünü döndürür"
    ],
    correctAnswer: "Sistemin o anki saatini döndürür",
    explanation: "Time fonksiyonu cihazın o anki saatini (saat:dakika:saniye) çıktı olarak verir!"
  },
  {
    id: "t5",
    category: "temel",
    machineName: "PARAMETRE",
    machineIcon: "📥",
    machineRole: "Çoklu Girdi Hunisi",
    inputDisplay: "3, 5, 8",
    expressionDisplay: "Sum(3, 5, 8)",
    capsuleOutput: "3",
    questionText: "Sum(3, 5, 8) ifadesinde makineye kaç tane parametre (girdi) gönderilmiştir?",
    options: ["3", "1", "16", "8"],
    correctAnswer: "3",
    explanation: "Parantez içinde virgülle ayrılmış 3, 5 ve 8 olmak üzere toplam 3 parametre vardır!"
  },
  {
    id: "s8",
    category: "metin",
    machineName: "LENGTH",
    machineIcon: "📏",
    machineRole: "Harf Sayıcı Makine",
    inputDisplay: "\"Robot\"",
    expressionDisplay: "Length(\"Robot\")",
    capsuleOutput: "5",
    questionText: "Length(\"Robot\") harf sayıcı makinesinden dışarı hangi sayı çıkar?",
    options: ["5", "4", "6", "3"],
    correctAnswer: "5",
    explanation: "Length(\"Robot\") kelimedeki tüm harfleri sayar: R-o-b-o-t toplam 5 harftir!"
  },
  {
    id: "s9",
    category: "metin",
    machineName: "MID",
    machineIcon: "🎯",
    machineRole: "Ortadan Kesme Makinesi",
    inputDisplay: "\"Bilgisayar\", 1, 5",
    expressionDisplay: "Mid(\"Bilgisayar\", 1, 5)",
    capsuleOutput: "\"Bilgi\"",
    questionText: "Mid(\"Bilgisayar\", 1, 5) → 1. harften başla, 5 harf kes! Çıktı ne olur?",
    options: ["\"Bilgi\"", "\"sayar\"", "\"ilgis\"", "\"Bilg\""],
    correctAnswer: "\"Bilgi\"",
    explanation: "Mid(\"Bilgisayar\", 1, 5) 1. harf olan 'B'den başlayıp 5 harf keser ve \"Bilgi\" çıkarır!"
  },
  {
    id: "d6",
    category: "donusturme",
    machineName: "VALUE",
    machineIcon: "🔢",
    machineRole: "Metni Sayıya Çevirici",
    inputDisplay: "\"42\"",
    expressionDisplay: "Value(\"42\")",
    capsuleOutput: "+42",
    questionText: "Value(\"42\") makinesi metin halindeki \"42\" değerini neye çevirir?",
    options: ["+42", "\"42\"", "6", "4.2"],
    correctAnswer: "+42",
    explanation: "Value(\"42\") tırnak içindeki metni işlem yapılabilen sayısal +42 değerine dönüştürür!"
  },
  {
    id: "d7",
    category: "donusturme",
    machineName: "STRING",
    machineIcon: "🔤",
    machineRole: "Sayıyı Metne Çevirici",
    inputDisplay: "100",
    expressionDisplay: "String(100)",
    capsuleOutput: "\"100\"",
    questionText: "String(100) makinesi 100 sayısını hangi çıktıya dönüştürür?",
    options: ["\"100\"", "+100", "10", "3"],
    correctAnswer: "\"100\"",
    explanation: "String(100) sayısal 100 değerini tırnaklı metin ifadesi (\"100\") haline getirir!"
  },
  {
    id: "d5",
    category: "donusturme",
    machineName: "SQRT(ABS)",
    machineIcon: "⚡",
    machineRole: "Çift Makine Finali",
    inputDisplay: "s = -64",
    expressionDisplay: "Sqrt(Abs(s))",
    capsuleOutput: "8",
    isComposite: true,
    questionText: "Final Etkinliği! s = -64 iken Sqrt(Abs(s)) çift makinesinden ne çıkar?",
    options: ["8", "-8", "64", "32"],
    correctAnswer: "8",
    explanation: "Önce içerideki Abs(-64) makinesi 64 üretir, ardından Sqrt(64) makinesi karekök alıp dışarı 8 çıkarır!"
  }
];

/**
 * Fisher-Yates karıştırma
 */
window.FF.shuffleArray = function (arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
};

/**
 * Her 20 turluk oyun için 4 kategoriden dengeli soru destesi oluşturur:
 * - 3 Temel Kavram
 * - 7 Matematik & İstatistik
 * - 5 Dizi / Metin (Kelime Ustası rozeti için garanti!)
 * - 5 Dönüştürme & Yardımcı (Birleşik soru en son 20. tura konur)
 */
window.FF.buildGameDeck = function () {
  const byCat = {
    temel: window.FF.shuffleArray(window.FF.QUESTIONS.filter(q => q.category === "temel")),
    matematik: window.FF.shuffleArray(window.FF.QUESTIONS.filter(q => q.category === "matematik")),
    metin: window.FF.shuffleArray(window.FF.QUESTIONS.filter(q => q.category === "metin")),
    donusturme: window.FF.shuffleArray(window.FF.QUESTIONS.filter(q => q.category === "donusturme" && !q.isComposite))
  };

  const compositeQ = window.FF.QUESTIONS.find(q => q.isComposite);

  // İlk 3 temel kavram başlarda çıksın ki öğrenci kavramı ısınarak pekiştirsin
  const intro = byCat.temel.slice(0, 3);
  // Orta turlar: 7 matematik + 5 metin + 4 dönüştürme (karışık)
  const middle = window.FF.shuffleArray([
    ...byCat.matematik.slice(0, 7),
    ...byCat.metin.slice(0, 5),
    ...byCat.donusturme.slice(0, 4)
  ]);

  // 20. tur: Final çift makine sorusu (kitaptaki etkinlik)
  const deck = [...intro, ...middle, compositeQ].map(q => ({
    ...q,
    shuffledOptions: window.FF.shuffleArray(q.options)
  }));

  return deck;
};
