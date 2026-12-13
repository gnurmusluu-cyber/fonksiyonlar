# 🏭 Fonksiyon Fabrikası: Sihirli Makineler Yarışı — Kurulum ve Kullanım Rehberi

9. sınıf öğrencileri için **Fonksiyonlar** konusunu gerçek bir fabrika makinesi (`Girdi Borusu → Dönen Dişliler → Çıktı Bandı`) olarak görselleştiren, üyelik gerektirmeyen çok oyunculu eğitsel web oyunu.

---

## 1. Hemen Deneme (Yerel Bilgisayarda)

Kurulum veya derleme (`npm`, `node` vb.) gerekmez!
- Doğrudan `index.html` dosyasına çift tıklayarak tarayıcıda açabilirsiniz, **veya**
- Terminalde şu komutu çalıştırıp `http://localhost:8080` adresine gidebilirsiniz:
  ```bash
  python3 -m http.server 8080
  ```
- **Çoklu Sekme Testi:** Firebase bağlamadan önce iki ayrı tarayıcı sekmesi açın: birinde öğrenci olarak yarışın, diğerinde **Öğretmen Paneli (PIN: `1234`)** açarak canlı yarışı ve liderlik tablosunu anlık izleyin!

---

## 2. Sınıfça Farklı Cihaz ve Ağlardan Yarışma (2 Dakikada Firebase Kurulumu)

Tüm sınıfın kendi telefonlarından veya laboratuvar bilgisayarlarından farklı internet ağlarıyla aynı anda yarışması ve skorların kalıcı saklanması için ücretsiz **Firebase Realtime Database** kullanın:

1. [Firebase Console](https://console.firebase.google.com) adresine Google hesabınızla giriş yapın ve **"Create a project"** (Proje Oluştur) deyin (ör: `fonksiyon-fabrikasi`).
2. Sol menüden **Build → Realtime Database** bölümüne girin ve **"Create Database"** butonuna tıklayın.
3. Konum olarak **Belgium (`europe-west1`)** seçin, güvenlik kurallarında **"Start in test mode"** (Test Modu) seçeneğini seçip **Enable** deyin.
4. Üstte çıkan Veritabanı URL'sini kopyalayın (ör: `https://fonksiyon-fabrikasi-default-rtdb.europe-west1.firebasedatabase.app`).
5. **İki kolay bağlantı yönteminden birini seçin:**
   - **Yöntem A (Kalıcı Kod Ayarı):** `js/firebase-config.js` dosyasını açın ve `databaseURL: ""` satırına URL'nizi yapıştırın.
   - **Yöntem B (Öğretmen Panelinden 1 Tıkla):** Oyunu açın → **👩‍🏫 Öğretmen Paneli (PIN: `1234`)** → en alttaki **Bulut Veritabanı** kutusuna URL'nizi yapıştırıp **"Bağlan ve Kaydet"** deyin. Oluşan **Paylaşım Linkini** kopyalayıp öğrencilere gönderdiğinizde tüm öğrenciler otomatik olarak sizin bulut veritabanınıza bağlanır!

---

## 3. Ücretsiz İnternette Yayınlama (Öğrencilerin Telefonundan Açması İçin)

En kolay yöntem (**Netlify Drop** — 30 saniye):
1. [app.netlify.com/drop](https://app.netlify.com/drop) sayfasını açın.
2. `fonksiyonlar` klasörünü sürükleyip bırakın.
3. Size verilen `https://...netlify.app` linkini öğrencilerle paylaşın (isterseniz akıllı tahtada QR koda çevirin)!

---

## 4. Öğretmen Kontrol Paneli & Akıllı Tahta İpuçları

- **Giriş PIN Kodu:** `1234` (`js/firebase-config.js` içinden değiştirilebilir).
- **📽️ Akıllı Tahta Projeksiyon Modu:** Tam ekran yüksek kontrastlı canlı yarış bandını, podyumu ve sınıf sıralamasını açar.
- **🗑️ Sıfırla Butonu:** Sayfa yenilense veya tarayıcı kapansa bile öğrenci skorları ve rozetleri silinmez. Veriler **yalnızca** Öğretmen Panelindeki **Sıfırla** butonuna basıp onayladığınızda temizlenir.
- **🧪 Demo Öğrenci Butonu:** Dersten önce akıllı tahtada yarış pistinin nasıl göründüğünü denemek için 4 örnek öğrenci ekler (ders öncesi Sıfırla ile temizleyebilirsiniz).
