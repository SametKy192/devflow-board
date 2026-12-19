# DevFlow — Teams tarzı iş birliği uygulaması: 7 günlük plan

Hedef: Mevcut Kanban board'unu, Microsoft Teams benzeri bir çalışma alanına çevirmek
(takımlar, kanallar, sohbet, görevler, takvim). Her gün tek bir çalışan, yayınlanabilir
dilim; gün sonunda bir commit (gerekirse birkaç küçük commit) ve GitHub Pages'e deploy.

## Mimari kararlar

- **Yayın (GitHub Pages) statik**: sunucu yok. Veri `localStorage`'da, bir `Repository`
  arayüzü arkasında tutulur (bütçe uygulamasındaki gibi). Gerçek zamanlı çok kullanıcılı
  çalışma için mevcut .NET API + SignalR sonradan aynı arayüzün arkasına takılır (Gün 7).
- **Demo çok kullanıcılı hissi**: sahte kullanıcılar (bot üyeler) ve `BroadcastChannel` ile
  aynı tarayıcıdaki sekmeler arası canlı senkron.
- Teknoloji aynı kalır: React 19 + TypeScript + Vite, düz CSS tasarım token'ları, lucide ikonlar.
- Her gün: typecheck + build yeşil, ekran görüntüsüyle açık/koyu/mobil kontrol.

## Gün planı

| Gün | Konu | Teslim edilen |
|---|---|---|
| 1 ✅ | **Tasarım sistemi + Teams kabuğu** | Açık/koyu tema token'ları, sol uygulama çubuğu (Sohbet, Takımlar, Görevler, Takvim), takım/kanal kenar çubuğu, üst bar + arama, mobilde alt çubuk. Mevcut board yeni kabuğa taşınır ve yeniden tasarlanır (kart, sütun, modal, toast). |
| 2 ✅ | **Veri katmanı + Takımlar/Kanallar** | `Repository` arayüzü, kullanıcı/takım/kanal modelleri, takım oluşturma, kanal oluşturma (genel/özel), üye listesi, profil/durum (çevrimiçi, meşgul). |
| 3 ✅ | **Kanal sohbeti** | Mesaj akışı, yanıt dizileri (thread), emoji tepkileri, @bahsetme, mesaj düzenleme/silme, okunmamış sayacı, markdown alt kümesi (kalın, kod, link). |
| 4 ✅ | **Görevler kanalla bütünleşir** | Her kanalda "Sohbet / Board / Dosyalar" sekmeleri; mesajdan görev oluştur; görev kartında yorumlar ve etiketler; görev detay paneli (düzenleme, atanan, bitiş tarihi). |
| 5 ✅ | **Takvim + toplantılar** | Hafta/ay görünümü, sprint ve görev bitiş tarihleri takvimde, toplantı oluşturma, kanala "toplantı kartı" düşmesi, hatırlatma bildirimleri. |
| 6 ✅ | **Dosyalar, bildirimler, arama** | Kanal dosya sekmesi (yerel, boyut sınırlı), bildirim merkezi (bahsetmeler, atamalar), global arama (mesaj + görev + kişi), `Ctrl+K` komut paleti. |
| 7 | **Cila, erişilebilirlik, gerçek zamanlı** | `BroadcastChannel` canlı senkron, klavye erişimi ve ekran okuyucu geçişi, testler, performans, README + ekran görüntüleri; isteğe bağlı: .NET API + SignalR adaptörü. |

## Çalışma düzeni

- Gün başına bir ana commit (`feat(day-N): ...`), push + Pages deploy kontrolü.
- Commit tarihleri gerçek zamanı gösterir; geçmişe tarihli commit atılmaz.
- Her gün sonunda kısa durum raporu: ne bitti, ne doğrulandı, ne kaldı.
