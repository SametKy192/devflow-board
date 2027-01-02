## 2027-01-02

**Yapıldı:** Toplantı deposu (LocalMeetingRepository) için 3 test eklendi: doğrulama, oluşturma/silme ve kalıcılık, başka sekmeden yeniden yükleme. Testin çalışması için meetingRepository.ts içindeki calendar import'una `.ts` uzantısı eklendi.
**Commit:** test(day-7): cover meeting repository validation, persistence and reload
**Geçen doğrulama:** npm ci, npm test (30/30), npm run build (tsc + vite).
**Doğrulanmayan:** tarayıcıda denenmedi (arayüz değişmedi).
**Sıradaki öneri:** Gün 7 ekran görüntüleri (tarayıcı gerekir); README son hali.

## 2027-01-01

**Yapıldı:** Sohbet deposu (LocalChatRepository) için 5 test eklendi: gönderme/doğrulama, yanıt kuralı, silme (mezar taşı), tepki aç/kapat, okunmamış sayacı. Test komutu artık src/data testlerini de çalıştırıyor ve --experimental-transform-types kullanıyor.
**Commit:** test(day-7): cover chat repository send, delete, reactions and unread
**Geçen doğrulama:** npm ci, npm test (27/27), npm run build (tsc + vite).
**Doğrulanmayan:** tarayıcıda denenmedi (arayüz değişmedi).
**Sıradaki öneri:** Gün 7 ekran görüntüleri (tarayıcı gerekir); README son hali.

## 2026-12-31

**Yapıldı:** Aktivite akışı (bahsetmeler ve yanıtlar) için 3 test eklendi; bunun için `mentions` küçük bir dosyaya (lib/mentions.ts) taşındı, markdown.tsx yine dışa aktarıyor.
**Commit:** test(day-7): cover activity feed and mentions
**Geçen doğrulama:** npm ci, npm test (22/22), npm run build (tsc + vite).
**Doğrulanmayan:** tarayıcıda denenmedi (davranış değişmedi).
**Sıradaki öneri:** Gün 7 ekran görüntüleri (tarayıcı gerekir); README son hali.

## 2026-12-30

**Yapıldı:** Avatar baş harfleri, avatar rengi (hueOf) ve öncelik yedeği için 3 test eklendi.
**Commit:** test(day-7): cover initials, avatar hue and priority fallback
**Geçen doğrulama:** npm ci, npm test (19/19), npm run build (tsc + vite).
**Doğrulanmayan:** tarayıcıda denenmedi (arayüz değişmedi).
**Sıradaki öneri:** Gün 7 ekran görüntüleri (tarayıcı gerekir); README son hali.

## 2026-12-29

**Yapıldı:** Takvim yardımcıları (gün ekleme, ay ızgarası, bitiş saati, etkinlik gruplama) için 4 test eklendi.
**Commit:** test(day-7): cover calendar date helpers and event grouping
**Geçen doğrulama:** npm ci, npm test (16/16), npm run build (tsc + vite).
**Doğrulanmayan:** tarayıcıda denenmedi (arayüz değişmedi).
**Sıradaki öneri:** Gün 7 ekran görüntüleri (tarayıcı gerekir); README son hali.

## 2026-12-28

**Yapıldı:** README'deki Erişilebilirlik satırına sohbet mesajlarının ekran okuyuculara duyurulduğu eklendi (sadece belge).
**Commit:** docs(day-7): mention screen reader chat announcements in README
**Geçen doğrulama:** npm ci, npm test (12/12), npm run build (tsc + vite).
**Doğrulanmayan:** tarayıcıda denenmedi (kod değişmedi).
**Sıradaki öneri:** Gün 7 ekran görüntüleri (tarayıcı gerekir); README son hali.

## 2026-12-27

**Yapıldı:** Sohbet mesaj listesi artık ekran okuyuculara "log" bölgesi olarak tanıtılıyor; yeni gelen mesajlar (başka sekmeden veya bot yanıtı) sesli duyuruluyor.
**Commit:** feat(day-7): announce new chat messages to screen readers
**Geçen doğrulama:** npm ci, npm test (12/12), npm run build (tsc + vite).
**Doğrulanmayan:** tarayıcıda ve gerçek ekran okuyucuyla denenmedi; yeni test yok (arayüz özniteliği).
**Sıradaki öneri:** Gün 7 ekran görüntüleri; README son hali.

## 2026-12-26

**Yapıldı:** README'deki Erişilebilirlik satırı güncellendi: ok tuşlu sekmeler, panel bağlantısı, Esc yığını ve sekme başlığı eklendi (sadece belge).
**Commit:** docs(day-7): list keyboard and tab-title accessibility features in README
**Geçen doğrulama:** npm ci, npm test (12/12), npm run build (tsc + vite).
**Doğrulanmayan:** tarayıcıda denenmedi (kod değişmedi).
**Sıradaki öneri:** Gün 7 ekran görüntüleri; README son hali.

## 2026-12-25

**Yapıldı:** Tarayıcı sekme başlığı artık bulunduğun yeri gösteriyor (ör. "#General · Posts — DevFlow"); ekran okuyucular ve sekme listesi için. Küçük pageTitle yardımcısı eklendi.
**Commit:** feat(day-7): page title follows the current channel and tab
**Geçen doğrulama:** npm ci, npm test (12/12, yeni pageTitle testleri dahil), npm run build (tsc + vite).
**Doğrulanmayan:** tarayıcıda denenmedi (başlığın gerçek güncellenmesi).
**Sıradaki öneri:** Gün 7 ekran görüntüleri; README son hali.

## 2026-12-24

**Yapıldı:** Kanal sekmeleri artık içerik paneline bağlı: sekmelere id ve aria-controls, içerik alanına tabpanel rolü ve aria-labelledby eklendi (ekran okuyucular için). İçerik bir sarmalayıcı div içine alındı, düzen CSS ile korundu.
**Commit:** feat(day-7): link channel tabs to their tab panel
**Geçen doğrulama:** npm ci, npm test (10/10), npm run build (tsc + vite).
**Doğrulanmayan:** tarayıcıda denenmedi (sarmalayıcının düzeni bozmadığı görsel olarak doğrulanmadı); yeni test yok (arayüz davranışı).
**Sıradaki öneri:** Gün 7 ekran görüntüleri; README son hali.

## 2026-12-23

**Yapıldı:** Kanal sekmeleri (Posts / Board / Files) klavyeyle gezilebilir: sol/sağ ok, Home ve End tuşları sekmeler arasında geçiş yapıyor; sadece seçili sekme Tab sırasında.
**Commit:** feat(day-7): arrow-key navigation for channel tabs
**Geçen doğrulama:** npm ci, npm test (10/10, yeni nextTabIndex testi dahil), npm run build (tsc + vite).
**Doğrulanmayan:** tarayıcıda denenmedi (gerçek odak davranışı); sekmelere tabpanel/aria-controls bağlanmadı.
**Sıradaki öneri:** Sekme panellerine aria-controls/tabpanel; Gün 7 ekran görüntüleri.

## 2026-12-22

**Yapıldı:** Komut paleti de Esc yığınına katıldı: görev paneli gibi bir katmanın üstünde açıkken Esc sadece paleti kapatıyor, alttaki panel açık kalıyor.
**Commit:** feat(day-7): command palette joins the Esc stack
**Geçen doğrulama:** npm ci, npm test (9/9), npm run build (tsc + vite).
**Doğrulanmayan:** tarayıcıda denenmedi (gerçek katman davranışı); yeni test yok (arayüz davranışı, yığın mantığı zaten testli).
**Sıradaki öneri:** Gün 7 ekran görüntüleri.

## 2026-12-21

**Yapıldı:** Üst üste açık katmanlarda Esc artık sadece en üsttekini kapatıyor (ör. görev paneli açıkken açılan pencere kapanınca panel açık kalıyor).
**Commit:** feat(day-7): Esc closes only the topmost layer
**Geçen doğrulama:** npm ci, npm test (9/9, yeni escapeStack testleri dahil), npm run build (tsc + vite).
**Doğrulanmayan:** tarayıcıda denenmedi (gerçek katman davranışı). Not: yerel dal ayrık HEAD'deydi, origin/main'e geçilerek devam edildi.
**Sıradaki öneri:** Gün 7 ekran görüntüleri; komut paletinin de Esc yığınına katılması.

## 2026-12-20

**Yapıldı:** Görev detay paneli Esc tuşuyla kapanıyor; kapanınca odak, paneli açan karta geri dönüyor.
**Commit:** feat(day-7): close task details with Esc and restore focus
**Geçen doğrulama:** npm ci, npm test (7/7), npm run build (tsc + vite).
**Doğrulanmayan:** tarayıcıda denenmedi; yeni test yok (arayüz davranışı). Panel yan panel olduğu için odak tuzağı eklenmedi; üstte pencere açıkken Esc ikisini birden kapatabilir.
**Sıradaki öneri:** Ekran görüntüleri ve Esc çakışması için kontrol.

## 2026-12-19

**Yapıldı:** README güncellendi: sohbet, takvim, aktivite merkezi, komut paleti, sekmeler arası canlı senkron ve erişilebilirlik özellikleri eklendi; test komutu yazıldı. Yol haritasında Gün 6 tamamlandı olarak işaretlendi.
**Commit:** docs(day-7): update README with chat, calendar, sync and accessibility features
**Geçen doğrulama:** npm ci, npm test (7/7), npm run build (tsc + vite).
**Doğrulanmayan:** tarayıcıda denenmedi; ekran görüntüleri eklenmedi.
**Sıradaki öneri:** Gün 7 ekran görüntüleri ve görev detay panelinde odak tuzağı.

## 2026-12-18

**Yapıldı:** Gün 7 erişilebilirlik: pencerelerde (görev oluşturma, takım/kanal diyalogları, toplantı) Tab tuşu pencere içinde döner, kapanınca odak eski yerine geri gelir.
**Commit:** feat(day-7): trap keyboard focus inside modal dialogs
**Geçen doğrulama:** npm ci, npm test (7/7, yeni trapTabIndex testleri dahil), npm run build (tsc + vite).
**Doğrulanmayan:** tarayıcıda denenmedi; görev detay paneli ve komut paleti tuzağa dahil değil. Not: yerel dal ayrık HEAD'deydi, origin/main'e geçilerek devam edildi.
**Sıradaki öneri:** Gün 7 README güncellemesi ve ekran görüntüleri.

## 2026-12-17

**Yapıldı:** Gün 7 erişilebilirlik: bildirim kutuları (toast) fareyle üzerine gelince veya odaklanınca kapanma sayacını durduruyor; böylece okunabiliyor ve "Geri al" gibi düğmelere ulaşılabiliyor.
**Commit:** feat(day-7): pause toast timer on hover and focus
**Geçen doğrulama:** npm ci, npm test (4/4), npm run build (tsc + vite).
**Doğrulanmayan:** tarayıcıda denenmedi; sayaç davranışı için test eklenmedi. Not: yerel main dalı geride kalmıştı, origin/main'e ileri sarılarak devam edildi.
**Sıradaki öneri:** Gün 7 cila (modal odak tuzağı), ardından README güncellemesi.

## 2026-12-16

**Yapıldı:** Test altyapısı eklendi (npm test, Node'un yerleşik test aracı, yeni bağımlılık yok). İlk testler: paylaşılan bağlantı çıkarma, baş harfler ve renk tonu yardımcıları. tsc testleri derlemeden hariç tutuyor.
**Commit:** test(day-7): add node test runner with tests for links and name helpers
**Geçen doğrulama:** npm ci, npm test (4/4), npm run build (tsc + vite).
**Doğrulanmayan:** tarayıcıda denenmedi (arayüz değişmedi).
**Sıradaki öneri:** Gün 7 cila ve erişilebilirlik, ardından README.

## 2026-12-15

**Yapıldı:** Gün 7 canlı senkron tamamlandı: görev panosu (görevler ve sprintler) da BroadcastChannel ile aynı tarayıcıdaki sekmelere anında yansır (demo modunda).
**Commit:** feat(day-7): live sync of the task board across browser tabs
**Geçen doğrulama:** npm ci, npm run build (tsc + vite).
**Doğrulanmayan:** iki sekmeyle tarayıcıda denenmedi; test altyapısı yok, test eklenmedi. Görev yorumları açık panelde henüz yenilenmiyor.
**Sıradaki öneri:** Test altyapısı (vitest) ve cila; ardından README.

## 2026-12-14

**Yapıldı:** Gün 7 canlı senkron: takım, kanal ve profil/durum değişiklikleri de BroadcastChannel ile aynı tarayıcıdaki sekmelere anında yansır.
**Commit:** feat(day-7): live sync of teams and channels across browser tabs
**Geçen doğrulama:** npm ci, npm run build (tsc + vite).
**Doğrulanmayan:** iki sekmeyle tarayıcıda denenmedi; test altyapısı yok, test eklenmedi. Görev panosu henüz senkronlanmıyor.
**Sıradaki öneri:** Görev panosunu senkronlamak; sonra cila, test altyapısı ve README.

## 2026-12-13

**Yapıldı:** Gün 7 canlı senkron genişledi: toplantılar da artık BroadcastChannel ile aynı tarayıcıdaki sekmelere anında yansır (bir sekmede oluşturulan/silinen toplantı diğerinde görünür).
**Commit:** feat(day-7): live sync of meetings across browser tabs
**Geçen doğrulama:** npm ci, npm run build (tsc + vite).
**Doğrulanmayan:** iki sekmeyle tarayıcıda denenmedi; test altyapısı yok, test eklenmedi. Görev panosu ve çalışma alanı henüz senkronlanmıyor.
**Sıradaki öneri:** Çalışma alanı (takım/kanal) verisini de senkronlamak; sonra cila ve README.

## 2026-12-12

**Yapıldı:** Gün 7 canlı senkron: aynı tarayıcıdaki sekmeler BroadcastChannel ile sohbet değişikliklerini birbirine anında yansıtır.
**Commit:** feat(day-7): live chat sync across browser tabs via BroadcastChannel
**Geçen doğrulama:** npm ci, npm run build (tsc + vite).
**Doğrulanmayan:** iki sekmeyle tarayıcıda denenmedi; test altyapısı yok, test eklenmedi. Yalnızca sohbet senkronlanıyor (görev panosu, takvim ve çalışma alanı henüz değil).
**Sıradaki öneri:** Aynı senkronu workspace/meeting verisine yaymak; sonra cila ve README.

## 2026-12-11

**Yapıldı:** Gün 7 erişilebilirlik başlangıcı: klavye kullanıcıları için "Skip to main content" bağlantısı eklendi (Tab ile görünür, ana içeriğe atlar).
**Commit:** c6aef1c feat(day-7): skip-to-content link for keyboard users
**Geçen doğrulama:** npm ci, npm run build (tsc + vite).
**Doğrulanmayan:** tarayıcıda denenmedi; test altyapısı yok, test eklenmedi. Üst çubuk global arama zaten Ctrl+K paletiyle karşılanıyor.
**Sıradaki öneri:** Gün 7: BroadcastChannel canlı senkron, ardından cila ve README.

## 2026-12-10 (ikinci dilim)

**Yapıldı:** Files sekmesi artık çalışıyor: kanalda paylaşılan bağlantıları (yinelenenler tek, en yeni üstte) kimin paylaştığı ve zamanıyla listeler. Dosya eki henüz desteklenmediği için şimdilik yalnızca bağlantılar.
**Commit:** e8a571e feat(day-6): Files tab listing links shared in the channel
**Geçen doğrulama:** npm ci, npm run build (tsc + vite).
**Doğrulanmayan:** tarayıcıda denenmedi; test altyapısı yok, test eklenmedi.
**Sıradaki öneri:** Üst çubuk global arama; ardından Gün 7.

## 2026-12-10

**Yapıldı:** Activity (bildirim merkezi): bana yapılan @bahsetmeler ve gönderilerime gelen thread yanıtları listelenir; görülmemişler vurgulanır, sol raydaki Activity rozeti gerçek görülmemiş sayıyı gösterir (eski sabit "3" kaldırıldı). Öğeye tıklayınca ilgili kanalın Posts sekmesi açılır.
**Commit:** 0388317 feat(day-6): Activity center with mentions, thread replies and unseen badge
**Geçen doğrulama:** npm ci, npm run build (tsc + vite).
**Doğrulanmayan:** tarayıcıda denenmedi; frontend'de test altyapısı yok, test eklenmedi.
**Sıradaki öneri:** Files sekmesi (kanal dosyaları) ve üst çubuk global arama; ardından Gün 7.
