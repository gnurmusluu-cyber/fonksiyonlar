/**
 * FONKSİYON FABRİKASI — Firebase Realtime Database Yapılandırması
 *
 * Sınıfça farklı cihazlardan ve ağlardan aynı anda yarışmak için:
 * 1. https://console.firebase.google.com adresinden ücretsiz bir proje oluşturun.
 * 2. Sol menüden "Build > Realtime Database" açıp "Create Database" deyin (Test Mode).
 * 3. Size verilen Veritabanı URL'sini (ör: https://proje-adi-default-rtdb.europe-west1.firebasedatabase.app)
 *    aşağıdaki `databaseURL` alanına yapıştırın (veya Öğretmen Paneli > Bulut Ayarları'ndan girin).
 *
 * Ayrıntılı resimli/adımlı rehber için KURULUM.md dosyasına bakın.
 */
window.FF = window.FF || {};

window.FF.FIREBASE_CONFIG = {
  databaseURL: "https://fonksiyonlar-925fa-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "fonksiyonlar-925fa"
};

/**
 * Varsayılan şubeler ve öğretmen paneli ayarları
 */
window.FF.APP_CONFIG = {
  teacherPin: "1234",
  branches: ["9-A", "9-B", "9-C", "9-D", "9-E", "9-F"],
  roundsPerGame: 20,
  maxBatteries: 3,
  baseScore: 100,
  maxSpeedBonus: 50,
  speedBonusWindowSec: 20
};
