# Chorono örneklerini açma protokolü

Bu belge web, masaüstü editörü ve Chorono Server arasındaki v1 uygulama sözleşmesidir. İlk örnek [Small Wins](https://www.chorono.com/animations/style-animations/small-wins). Ana düğme seçili yatay veya dikey varyantı açmayı dener. Editör süresi içinde isteği kabul ederse işlem editörde devam eder. Tarayıcıya kabul bildirimi ulaşmazsa aynı tıklama **Kütüphanem** akışına geçer.

## 1. Web’de tek düğme

- Varyant seçicinin altındaki tek proje düğmesi **Chorono’da Aç**. Yardım metni **Editör açılamazsa örnek kütüphanene eklenir.** İngilizce sayfada düğme **Open in Chorono**.
- Düğme tıklanınca web, seçili örnek ve varyantı işlem boyunca sabitler. Tarayıcıdan gelen bu eylemle birlikte sunucuya deneme kaydı açma isteğini başlatır ve `chorono://` adresini aynı tıklama içinde işletim sistemine iletir. Kayıt isteğinin yanıtını beklemeden protokolü açarak kullanıcı etkileşimi bağlamını korur. Sayfa protokolü yalnızca açık bir kullanıcı eylemiyle çağırır. [MDN kullanıcı etkileşimi](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/User_activation)
- Deneme sırasında düğme **Chorono açılıyor…** durumuna geçer. Tarayıcıya geri dönüldüğünde güncel sunucu durumu okunur. Pencere odağı ve sekme görünürlüğü yalnızca durum sorgusunun zamanlamasını belirler. Editörün isteği kabul edip etmediği sunucudaki kayıttan doğrulanır.
- Kabul gelirse örnek editörde açılır. Kütüphane akışına geçilirse oturumu açık kullanıcının seçili varyantı hesabına eklenir. Misafir kullanıcı aynı örnek için **Kütüphanene eklemek için giriş yap** adımına geçer. Hesap yazması tamamlanınca **Kütüphanene eklendi** gösterilir.
- Proje sayfası dosya indirme düğmesini ve indirme sayfasına yönlendirmeyi kaldırır. Editör proje verisini açma işleminin parçası olarak Chorono’nun HTTPS uçlarından alır.

## 2. `chorono://` v1 URI biçimi

```text
chorono://open-example/<collection>/<slug>?v=1&variant=<variant>&attempt=<attemptId>
chorono://open-example/style-animations/small-wins?v=1&variant=portrait&attempt=7ec38a0d17cae49f6854e2ba130f2ac5
```

| Parça | Kural |
| --- | --- |
| Şema ve eylem | Şema `chorono`, host `open-example`. Host bir komut adıdır. Yerel makineye veya uzak sunucuya karşılık gelmez. |
| `collection`, `slug` | İki zorunlu yol parçası. Her biri en fazla 100 karakter ve `[a-z0-9]+(?:-[a-z0-9]+)*` biçiminde. Birlikte yayımlanmış örneğin mevcut `collection/slug` kimliğini verir. |
| `v` | Zorunlu protokol sürümü. Bu sözleşmede yalnızca `1`. Proje dosyasının biçim sürümü katalogdan ve dosyadan okunur. |
| `variant` | Zorunlu. Aynı küçük harfli anahtar biçiminde en fazla 32 karakter. Anahtarın yayımlanmış katalog kaydında birebir eşleşmesi gerekir. Small Wins için `landscape` veya `portrait`. |
| `attempt` | Web düğmesi için zorunlu 32 küçük hex karakter. Tarayıcı her tıklama için güvenli rastgele 128 bit üretir. Web dışında doğrudan örnek açan bağlantılar bu alanı atlayabilir ve yalnızca editöre gider. |

URI en fazla 1024 ASCII karakter içerir. Sorgu parametreleri herhangi bir sırada gelebilir ve her biri en fazla bir kez bulunur. Bilinmeyen parametre, `#` bölümü, kullanıcı bilgisi, port, yüzde kodlaması, boş veya ek yol parçası, ters eğik çizgi ve `.` ya da `..` parçaları reddedilir. Ham girdinin yapısı, standart URL ayrıştırıcısı yol parçalarını normalleştirmeden önce doğrulanır. URI yalnızca bu tabloda tanımlanan verileri taşır. Oturum kimliği, dosya yolu, dosya adresi ve geri dönüş adresi sözleşme dışındadır.

Bilinmeyen sürüm veya eylem editörde anlaşılır bir hata gösterir. Geçersiz bir bağlantı çalışma alanını değiştirmez. Beklenmeyen bir varyant için editör varsayılan projeye geçmez. Site üzerindeki paylaşım adresi mevcut HTTPS örnek sayfasıdır.

## 3. Editör kabulü ve zaman aşımı

**Kabul**, birincil editör sürecinin URI’yi doğrulayıp açma isteğini işleme almasıdır. Bildirim proje yüklenmeden ve kaydedilmemiş belge onayı gösterilmeden önce gönderilir.

Chorono Server kısa ömürlü kayıtta `attemptId`, `collection`, `slug`, `variant`, tarayıcı doğrulama değerinin özeti, `status`, `createdAt`, `fallbackAt` ve `expiresAt` tutar. İlk sürüm için önerilen değerler kütüphane geçişinden önce **12 saniye** bekleme, deneme kaydında **2 dakika** ömür ve görünür sekmede **1 saniye** sorgu aralığı. Süreler kayıt açılırken sunucu saatinden hesaplanır. Paketli uygulamanın soğuk açılış ölçümüyle doğrulanır.

| İstek | Sözleşme |
| --- | --- |
| Web → `POST /api/example-launches` | JSON gövdesi `{ attemptId, collection, slug, variant }`. Tarayıcı ayrıca ikinci bir rastgele değer üretir ve `X-Chorono-Launch-Proof` başlığında gönderir. Sunucu yayımlanmış örneği doğrular, durumu `pending` olarak açar ve `201` ile `{ status, fallbackAt, expiresAt }` verir. Aynı değerlerle tekrar isteği `200` ile mevcut kaydı döndürür ve süreyi uzatmaz. |
| Masaüstü → `POST https://api.chorono.com/api/v1/example-launches/{attemptId}/accept` | JSON gövdesi `{ v: 1, collection, slug, variant }`. Kimlik ve varyant süresi geçmemiş kayıtla eşleşirse `pending` durumunu atomik olarak `accepted` yapar. İlk ve tekrarlanan başarılı kabul `204` döner. Kütüphane akışı kazanmışsa `409`, bilinmeyen, eşleşmeyen veya süresi biten deneme `404` döner. Başlangıç kaydı henüz açılmadıysa veya ağ yanıtı kayıpsa istemci aynı isteği kısa aralıklarla en çok 4 saniye yeniden dener. `409` denemeyi sonlandırır. |
| Web → `GET /api/example-launches/{attemptId}` | Başlangıçtaki tarayıcı doğrulama başlığıyla durumu okur. `200` yanıtı `{ status, fallbackAt, expiresAt }` döndürür. Bilinmeyen, süresi biten veya doğrulaması eşleşmeyen deneme `404` döner. |
| Web → `POST /api/example-launches/{attemptId}/fallback` | Aynı tarayıcı doğrulamasıyla çağrılır. Sunucu, `fallbackAt` anından sonra `pending` durumunu atomik olarak `fallback` yapar. `200` yanıtı `{ status, fallbackAt, expiresAt }` döndürür. `status` değeri `accepted` ise web akışı biter, `pending` ise belirtilen zamana kadar bekler, `fallback` ise yanıtın `library` alanına göre devam eder. |

`pending → accepted` ve `pending → fallback` birbirini dışlayan sunucu geçişleridir. Masaüstü, `attempt` taşıyan bağlantıyla projeyi yalnızca kabul ucu `204` döndürdüğünde açar. Önce kütüphane akışı kazanırsa geciken editör isteği belgeyi açmaz. Kabul kazanırsa web giriş ekranına geçmez. Tarayıcı sekmesi geri geldiğinde zaman aşımı adımından önce durumu okur. Kayıt süresi geçer veya sunucu durumu alınamazsa site **Tekrar dene** durumunu aynı düğmede gösterir. Sonucu bilinmeyen bir deneme üzerinden hesaba kayıt yapılmaz.

Tarayıcı doğrulama değeri 256 bit güvenli rastgele veriden üretilmiş 64 küçük hex karakterdir ve yalnızca sekmede ve HTTPS istek başlıklarında taşınır. Editörün kabul ucu yalnızca yüksek entropili deneme kimliği ile örnek ve varyant eşleşmesini kullanır. Web hesabı ve kütüphane yetkilendirmesi mevcut oturum üzerinden yapılır. Durum uçları `Cache-Control: no-store` döndürür. Web yazmalarında `Origin`, JSON içerik türü ve gövde sınırı doğrulanır. Başlangıç ve kabul uçlarında hız sınırı uygulanır. Telemetriye yalnızca sonuç türü ve süre ölçümü gider.

## 4. İşletim sistemi ve Electron

| Paket | Protokol kaydı ve istek teslimi |
| --- | --- |
| Windows | Kurulumlu paket protokolü paket akışında kaydeder. Mevcut ZIP dağıtımında paketli editör ilk çalıştırmada `app.setAsDefaultProtocolClient('chorono')` ile geçerli yürütülebilir dosyayı kaydeder. Paket taşındıktan sonra sıradan bir editör açılışı kaydı yeniler. Soğuk açılışta `process.argv`, çalışan editörde `second-instance` kullanılır. |
| Ubuntu | DEB paketi `.desktop` dosyasında `x-scheme-handler/chorono` ve URI’yi argüman olarak alan bir `Exec` bildirir. Soğuk açılışta `process.argv`, çalışan editörde `second-instance` kullanılır. |
| macOS | Paket `Info.plist` içinde `CFBundleURLTypes` ve `chorono` şemasını bildirir. Ana süreç `open-url` dinleyicisini `ready` öncesinde kaydeder ve hem erken hem çalışan süreç teslimlerini işler. |

Platform olaylarının sözleşmesi Electron’un paketli uygulama davranışına dayanır. Özellikle ilk uygulama açılışı ve tek örnek kilidi her hedefin gerçek dağıtım paketiyle doğrulanır. [Electron deep link rehberi](https://www.electronjs.org/docs/latest/tutorial/launch-app-from-url-in-another-app), [Electron uygulama API’si](https://www.electronjs.org/docs/latest/api/app)

1. `packages/desktop/main.cjs` tüm platform girişlerini tek URI doğrulayıcısına verir. Komut satırı protokol girdisi için argüman sırasından bağımsız taranır. İkinci süreç seçili girdiyi `requestSingleInstanceLock` verisiyle birincil sürece iletebilir. Yalnızca birincil süreç kabul isteği gönderir ve proje açar.
2. Birincil süreç aynı `attemptId` için bir açma komutu işler. İşlenmiş deneme kimlikleri sunucudaki kayıt ömrü boyunca bellekte tutulur. Editör penceresi henüz hazır değilse doğrulanmış seçim kuyrukta bekler. Bekleyen bir açma isteği varsa otomatik güncelleme ve yeniden başlatma editör işlemi tamamlanana kadar ertelenir.
3. Masaüstü ana süreci yalnızca doğrulanmış `collection`, `slug` ve `variant` seçimini mevcut ana çerçeveye dar kapsamlı IPC ile iletir. Alıcı yalnızca paketli editörün mevcut yerel kaynağıdır. Deep link ana pencereye adres olarak yüklenmez ve çalıştırılabilir komuta çevrilmez.
4. Editör aynı DB katalog kaydını sorgular, yayımlanmış varyant dosyasını sabit Chorono HTTPS kaynakları üzerinden alır ve mevcut portable proje yükleyicisini kullanır. Boyut, biçim ve kaynak adresi doğrulaması tamamlanmadan çalışma alanı değiştirilmez. Açık projede kaydedilmemiş değişiklik varsa mevcut onay akışı kullanılır. Proje açma hatası editörde bildirilir.

## 5. Giriş ve kütüphaneye ekleme

- `fallback` kesinleşince web uçları mevcut `web-account` oturumunu kontrol eder. Kullanıcı giriş yapmışsa sunucu seçili varyantı hesabına idempotent biçimde ekler ve `library: { status: "saved" }` döndürür. Geçici servis hatası `503` döndürür ve aynı `fallback` isteği güvenle tekrarlanabilir. Başarı durumu yazma işlemi tamamlandıktan sonra gösterilir.
- Misafir için sunucu seçili örnek ve varyanta bağlı, tarayıcıya bağlanan tek kullanımlık bir kütüphane niyeti oluşturur ve `library: { status: "sign-in", path: "/sign-in?libraryIntent=<id>" }` döndürür. Önerilen süre **15 dakika**. Niyet kimliği yalnızca kayıt seçicidir. Tarayıcı bağı sunucunun koyduğu `HttpOnly` oturum bilgisiyle doğrulanır. Mevcut `/sign-in` sayfası hangi örneğin ekleneceğini gösterir. Başarılı oturumdan sonra aynı web kaynağından `POST /api/library-intents/{id}/complete` niyeti doğrular, o anki doğrulanmış hesaba eklemeyi tamamlar ve `303` ile sunucunun katalog kaydından ürettiği örnek sayfasına döndürür. İptal veya süre dolumunda niyet geçersiz olur.
- Kalıcı kaydın benzersiz anahtarı `(userId, sampleId, variant)` olur. `userId` doğrulanmış hesabın sabit kimliğidir. Aynı varyantın yeniden eklenmesi başarı sayılır ve ikinci kayıt oluşturmaz. Sonuç kaybolduğunda yinelenen istek mevcut kaydı döndürür. Kütüphane web hesabında ve aynı hesapla giriş yapılan editörde görünür.
- Kayıt yayımlanmış katalog varyantına işaret eder. Örnek yayından kaldırılmışsa var olan kayıt **Artık kullanılabilir değil** durumunu gösterir. Editörde yapılan yeni düzenlemeler kullanıcının mevcut proje kaydetme akışıyla kendi proje kopyasında tutulur.

## 6. DB katalog bağlantısı

Web’deki **Animations** ile editördeki **Examples** aynı `/api/v1/animation-samples` API’sini ve yayımlanma kurallarını kullanır. Mevcut medya modeli bir proje JSON’u ve bir MP4 taşıyor. CMS ve katalog detay yanıtı örneğe bağlı, anahtarı sabit proje varyantlarını yayımlayacak şekilde genişletilir. Small Wins için `landscape` **1920 × 1080**, `portrait` **1080 × 1920**. Tek dosyalı örnekler için bir varsayılan varyant yayımlanır. Proje düğmesi yayımlanmış bir proje varyantı olan örneklerde yer alır.

## 7. Kabul senaryoları

| Senaryo | Beklenen sonuç |
| --- | --- |
| Kurulu editör kapalı veya çalışıyor | Bir tıklama seçili örneği doğru boyutta ve düzenlenebilir olarak açar. Kütüphane geçişi başlamaz. |
| Editör yok, sürüm protokolü desteklemiyor veya tarayıcı isteği engelliyor | Kabul gelmez. Oturumlu kullanıcının seçili varyantı eklenir. Misafir, seçimi koruyarak girişe geçer. |
| Tarayıcıdaki uygulama açma onayı gecikti | Editör kabulü ile kütüphane geçişinden yalnızca biri kazanır. İki işlem birden gerçekleşmez. |
| İstek tekrarı, `second-instance` tekrarı veya ağ yanıtı kaybı | Bir deneme tek belge açar. Aynı hesap, örnek ve varyant için tek kütüphane kaydı oluşur. |
| Yatay ve dikey varyantlar ayrı ayrı seçildi | Editör, geri dönüş ve kütüphane aynı seçimi korur. İki varyant birbirinden bağımsız açılır ve eklenir. |
| Giriş iptal edildi, niyetin süresi geçti veya niyet farklı tarayıcıdan kullanıldı | Hesaba kayıt yapılmaz. |
| Hatalı URI, farklı örnek kimliğiyle kabul, harici dosya adresi veya yayımdan kaldırılmış varyant | Girdi reddedilir. Açık belge ve hesap kütüphanesi korunur. |
| Kabul servisinde kesinti | Web yeniden deneme durumunu gösterir. Sonucu bilinmeyen denemeden kütüphane yazması çıkmaz. |

Paket doğrulaması Windows ZIP, Ubuntu DEB ve macOS uygulama paketinde yapılır. Web kabulü desteklenen tarayıcılarda, uygulama açık ve kapalıyken, kurulu olmayan bir makinede ve protokol onayının reddedildiği durumda çalıştırılır.
