/* Turkish source text is retained for instant, state-preserving language switching.
   Skips [data-no-translate] subtrees so user-entered data and self-localized modules are never mutated. */
(function(){
  'use strict';
  const pairs=[
    ['Sınavların eşit ağırlıklı olduğu varsayılmıştır: syllabus’taki formül ile toplam %70 ifadesi arasında belirsizlik var. Active Lecture ve Recitation %80 katılımda tam puana ulaşır. Harf tahmini 2026 Güz syllabus kılavuzuna göre yuvarlanır; iki sınav da girildiğinde ortalamaları 30’un altındaysa F uygulanır. Boş sınav notu kaçırılmış sayılmaz; sınavın kaçırılması ve NA koşullarını ayrıca kontrol et.','Exams are assumed equally weighted: the syllabus formula conflicts with the 70% total. Active Lecture and Recitation reach full credit at 80% participation. The letter estimate is rounded according to the Fall 2026 syllabus guidelines; an exam average below 30 yields F when both scores are entered. A blank exam score does not mean a missed exam; check missed-exam and NA conditions separately.'],
    ['2025–2026 Güz şablonudur. Active Lecture %80 katılımda tam puana ulaşır; Recitation quiz’lerinde en düşük 3 not düşülür. Genel puan harf tahmini için yuvarlanır (0,5 ve üzeri yukarı); iki sınav da girildiğinde ortalamaları 30’un altındaysa F uygulanır. Kaynak PDF’deki harf notu tablosu görseli yüklenemediğinden örnek ölçek gösterilir; kendi şubendeki tabloya göre düzenleyebilirsin. Boş sınav notu kaçırılmış sayılmaz; sınav kaçırma (F/NA) koşullarını ayrıca kontrol et.','Fall 2025–2026 template. Active Lecture reaches full credit at 80% participation; the lowest 3 recitation quiz scores are dropped. The overall score is rounded for the letter estimate (0.5 and above rounded up); an exam average below 30 yields F when both exam scores are entered. Because the letter-grade table image in the source PDF failed to render, an example scale is shown; you can edit it to match your section’s table. A blank exam score does not mean a missed exam; check missed-exam (F/NA) rules separately.'],
    ['2025–2026 Güz şablonudur. İki vizenin ağırlıklı kategori notunu gir; sınavların tek tek ağırlıklarının eşit olduğu varsayılmamıştır. Recitation (%6) ve ders katılımı (%5) ile ağırlıklar toplam %105 ediyor ve doğrudan hesaplanır; güncel syllabus’ınla doğrula. Harf sınırları belirtilmemiştir; telafi dahil 2 veya daha fazla sınav kaçırılması NA ile sonuçlanır.','Fall 2025–2026 template. Enter the weighted score for both midterms; individual exam weights are not assumed equal. With recitation (6%) and lecture attendance (5%), weights total 105% and are calculated directly; confirm with your current syllabus. Letter grade thresholds are not specified; missing 2 or more exams including the make-up results in NA.'],
    ['2025–2026 Güz şablonudur. 6 quiz ve 2 ödevin ağırlıklı kategori ortalamalarını gir; eşit ağırlıklı oldukları varsayılmamıştır. Syllabus’ta harf sınırları vardır (90–54); kesirli notların yuvarlanması belirtilmediğinden harf notunu ve NA koşulunu (5’ten fazla tartışma ve iki sınavın kaçırılması) güncel syllabus’ınla doğrula.','Fall 2025–2026 template. Enter the weighted category averages for the 6 quizzes and 2 assignments; equal weights are not assumed. The syllabus specifies letter thresholds (90–54), but rounding of fractional scores is unspecified; confirm your letter grade and the NA rule (missing more than 5 discussions and both exams) with your current syllabus.'],
    ['2025–2026 Güz şablonudur. İki vizenin ağırlıklı kategori notunu gir; sınavların tek tek ağırlıklarının eşit olduğu varsayılmamıştır. Ders katılımı (%5) ile ağırlıklar toplam %105 ediyor ve doğrudan hesaplanır; güncel syllabus’ınla doğrula. Harf sınırları belirtilmemiştir; 7 recitation veya 3 sınavdan 2’sinin kaçırılması otomatik NA ile sonuçlanır.','Fall 2025–2026 template. Enter the weighted score for both midterms; individual exam weights are not assumed equal. With lecture attendance (5%), weights total 105% and are calculated directly; confirm with your current syllabus. Letter grade thresholds are not specified; missing 7 recitations or 2 of the 3 exams automatically results in NA.'],
    ['2025–2026 Güz şablonudur. İki vizenin ağırlıklı kategori notunu gir; sınavların tek tek ağırlıklarının eşit olduğu varsayılmamıştır. Harf sınırları ve olası ek koşullar ek syllabus dosyasında yer alabileceğinden güncel dönem syllabus’ınla doğrula.','Fall 2025–2026 template. Enter the weighted score for both midterms; individual exam weights are not assumed equal. Because letter thresholds and additional rules may be in the attached syllabus file, confirm with your current semester syllabus.'],
    ['2025–2026 Güz şablonudur. 5 laboratuvardan en iyi 4’ünün ortalamasını gir. Katılım alanına ham puanını gir: 15 ve üzeri puan tam (%10) sayılır, 15’in altı (10×puan/15) olarak hesaplanır. Syllabus çan olmadığını ve yaklaşık 3’er puanlık aralıkları (A > 90, A− > 87; D–F sınırı dağılıma bağlı) belirtir; harf sınırlarını buna göre düzenleyebilirsin.','Fall 2025–2026 template. Enter the average of your best 4 of 5 labs. Enter raw participation points: 15 or more points earn full credit (10%), and fewer than 15 count as (10 × points / 15). The syllabus notes no curve and rough 3-point intervals (A > 90, A− > 87; D–F depends on distribution); you can adjust the thresholds accordingly.'],
    ['2025–2026 Güz şablonudur. İki vizenin ağırlıklı kategori notunu gir; sınavların tek tek ağırlıklarının eşit olduğu varsayılmamıştır. Ders (%5) ve recitation katılımı (%5) ile ağırlıklar toplam %105 ediyor ve doğrudan hesaplanır; güncel syllabus’ınla doğrula. Harf sınırları ve ek koşullar ek syllabus dosyasında yer alabileceğinden ayrıca kontrol et.','Fall 2025–2026 template. Enter the weighted score for both midterms; individual exam weights are not assumed equal. With lecture (5%) and recitation attendance (5%), weights total 105% and are calculated directly; confirm with your current syllabus. Check the attached syllabus file for letter thresholds and additional rules.'],
    ['2025–2026 Güz şablonudur. 5 ödev/lab kaleminin ağırlıklı kategori notunu gir; bireysel ağırlıkları dönem içinde belirlenir ve proje ağırlığı yaklaşık %15 (±%2) olarak belirtilmiştir. Harf sınırları ve intihal cezası (-100) gibi özel koşulları ek syllabus dosyasından doğrula.','Fall 2025–2026 template. Enter the weighted category score for the 5 assignment/lab items; individual weights are determined during the term and the project weight is stated as around 15% (±2%). Confirm letter thresholds and special rules such as the plagiarism penalty (-100) in the attached syllabus file.'],
    ['2025–2026 Güz şablonudur. İki vizenin ağırlıklı kategori notunu gir; sınavların tek tek ağırlıklarının eşit olduğu varsayılmamıştır. Aktif katılım en fazla 5 puanlık bonus sağlayabilir ve tüm ana notlar girildiğinde eklenir. Harf sınırları ve ek koşullar için güncel syllabus’ınla doğrula.','Fall 2025–2026 template. Enter the weighted score for both midterms; individual exam weights are not assumed equal. Active participation may add up to 5 bonus points once all main scores are entered. Confirm letter thresholds and additional rules with your current syllabus.'],
    ['2025–2026 Güz şablonudur. 3 ödev ve 2 quizin ağırlıklı kategori ortalamalarını gir; eşit ağırlıklı oldukları varsayılmamıştır. Harf sınırları belirtilmemiştir; intihal durumunda ders doğrudan F ile sonuçlanır. Güncel dönem syllabus’ınla doğrula.','Fall 2025–2026 template. Enter the weighted category averages for the 3 homeworks and 2 quizzes; equal weights are not assumed. Letter thresholds are not specified; plagiarism automatically results in F. Confirm with your current semester syllabus.'],
    ['2025–2026 Güz şablonudur. 5 ödev ve 14 quizin ağırlıklı kategori ortalamalarını gir; eşit ağırlıklı oldukları varsayılmamıştır. Harf sınırları ve ek koşullar ek syllabus dosyasında yer alabileceğinden güncel dönem syllabus’ınla doğrula.','Fall 2025–2026 template. Enter the weighted category averages for the 5 assignments and 14 quizzes; equal weights are not assumed. Because letter thresholds and additional rules may be in the attached syllabus file, confirm with your current semester syllabus.'],
    ['2025–2026 Güz şablonudur. 4 quizin ağırlıklı kategori ortalamasını gir; eşit ağırlıklı oldukları varsayılmamıştır. Harf sınırları ve ek koşullar ek syllabus dosyasında yer alabileceğinden güncel dönem syllabus’ınla doğrula.','Fall 2025–2026 template. Enter the weighted category average for the 4 quizzes; equal weights are not assumed. Because letter thresholds and additional rules may be in the attached syllabus file, confirm with your current semester syllabus.'],
    ['2025–2026 Güz şablonudur. 2 quizin ağırlıklı kategori ortalamasını gir; eşit ağırlıklı oldukları varsayılmamıştır. Harf sınırları ve olası bonus/ek koşullar ek syllabus dosyasında yer alabileceğinden güncel dönem syllabus’ınla doğrula.','Fall 2025–2026 template. Enter the weighted category average for the 2 quizzes; equal weights are not assumed. Because letter thresholds and any bonus/additional rules may be in the attached syllabus file, confirm with your current semester syllabus.'],
    ['2025–2026 Güz şablonudur. 4 ödevin ağırlıklı kategori notunu gir; eşit ağırlıklı oldukları varsayılmamıştır. Harf sınırları ve olası ek koşullar ek syllabus dosyasında yer alabileceğinden güncel dönem syllabus’ınla doğrula.','Fall 2025–2026 template. Enter the weighted category score for the 4 assignments; equal weights are not assumed. Because letter thresholds and additional rules may be in the attached syllabus file, confirm with your current semester syllabus.'],
    ['2025–2026 Güz (A1 şubesi) şablonudur. Değerlendirme ağırlıkları, alt quiz dağılımları ve harf sınırları şubeye göre değişebileceğinden kendi şubenin güncel syllabus’ıyla doğrula.','Fall 2025–2026 (Section A1) template. Assessment weights, quiz breakdowns and letter thresholds may vary by section; confirm with your section’s current syllabus.'],
    ['2025–2026 Güz (A1 şubesi) şablonudur. Değerlendirme ağırlıkları ve harf sınırları şubeye göre değişebileceğinden kendi şubenin güncel syllabus’ıyla doğrula.','Fall 2025–2026 (Section A1) template. Assessment weights and letter thresholds may vary by section; confirm with your section’s current syllabus.'],
    ['2025–2026 Güz şablonudur. Harf sınırları ve olası ek koşullar ek syllabus dosyasında yer alabileceğinden güncel dönem syllabus’ınla doğrula.','Fall 2025–2026 template. Because letter thresholds and additional rules may be in the attached syllabus file, confirm with your current semester syllabus.'],
    ['Tahmini puan harf için yuvarlanır; başlangıç sınırları örnek ölçektir ve bu dersin resmî sınırları olarak doğrulanmamıştır. Sınav kaçırma ve NA koşulları ayrıca kontrol edilmelidir.','The estimated score is rounded for the letter grade; default thresholds are an example scale and have not been verified as official for this course. Missed-exam and NA conditions must be checked separately.'],
    ['Sınav ortalaması 30’un altında: syllabus kuralına göre F. ','The exam average is below 30: F under the syllabus rule. '],
    ['2026 Güz syllabus harf aralıkları kılavuzdur; tahmini puan harf için yuvarlanır. Sınav kaçırma ve NA koşulları ayrıca kontrol edilmelidir.','Fall 2026 syllabus letter ranges are guidelines; the estimated score is rounded for the letter grade. Missed-exam and NA conditions must be checked separately.'],
    ['Ders kodunu seç: bilinen derslerde SÜ kredisi otomatik dolar. Kredi değiştirilebilir. P, S, U, T ve W GPA’ya dahil edilmez. NA için dersin GPA’ya dahil olup olmadığını seç. Tekrar edilen bir dersin en güncel notunu en alttaki satıra gir; satırlar dönem tarihine göre otomatik sıralanmaz. Yalnızca aynı ders kodları eşleştirilir; ders adları ve farklı kodlu eşdeğer dersler otomatik eşleştirilmez.','Choose a course code: SU credits are filled in automatically for known courses and can be edited. P, S, U, T and W are excluded from GPA. For NA, choose whether the course counts towards GPA. Enter the most recent grade for a repeated course in the bottommost row; rows are not sorted by semester automatically. Only identical course codes are matched; course names and equivalent courses with different codes are not matched automatically.'],
    ['NA · GPA içi (0)','NA · counts in GPA (0)'],
    ['NA · GPA dışı','NA · excluded from GPA'],
    ['Tekrarlanan ders kodları: ','Repeated course codes: '],
    ['. Her ders için en alttaki geçerli satır kullanılıyor; tarih sırasını kontrol et.','. The bottommost valid row is used for each course; check the chronological order.'],
    ['Tekrarlanan bir dersin son satırı GPA dışı olduğu için önceki geçerli not korundu.','The previous earned grade was kept because the latest repeated row is excluded from GPA.'],
    ['Tekrarlanan bir dersin son satırı eksik; o ders şu anda hesaplanmıyor.','The last row for a repeated course is incomplete; that course is currently excluded from the calculation.'],
    ['GPA dışı seçilen notlar ortalamaya katılmadı.','Grades marked as excluded from GPA were not included in the average.'],
    ['Tekrarlandı · alttaki satır geçerli','Superseded · later row applies'],
    ['su.grades ile Sabancı Üniversitesi ders notunu, tahmini harf notunu, GPA ve mezuniyet ortalamanı kolayca hesapla.','Calculate your Sabancı University course grades, estimated letter grades, GPA and graduation average easily with su.grades.'],
    ['Hedeflerini ve farklı senaryoları keşfet.','Explore your goals and different scenarios.'],
    ['Planlamaya başla','Start planning'],
    ['Tüm ana notlar girildi','All main scores entered'],
    ['Geçici tahmin','Provisional estimate'],
    ['Düzenlenmiş ölçek','Customised scale'],
    ['Syllabus kılavuzu','Syllabus guideline'],
    ['Syllabus tablosuna dayalı','Based on syllabus table'],
    ['Örnek ölçek · resmî değil','Example scale · not official'],
    ['Akademik planlama','Academic planning'],
    ['Hedeflerini planla','Plan your goals'],
    ['Kendi bilgilerinle farklı olasılıkları dene.','Explore different scenarios using your own information.'],
    ['Öğrenci özeti','Student overview'],
    ['Dönemin bir bakışta','Your semester at a glance'],
    ['Bu oturumda girdiğin bilgilerle güncellenir; resmî transkript yerine geçmez.','Updates with information entered in this session; it does not replace your official transcript.'],
    ['GPA hesabın','Your GPA calculation'],
    ['Henüz hesaplanmadı','Not calculated yet'],
    ['Mezuniyet tahmini','Graduation estimate'],
    ['Kredi ağırlıklı tahmin','Credit-weighted estimate'],
    ['Planlama araçlarını aç →','Open planning tools →'],
    ['Sonuçlar girdiğin bilgilere dayalı tahmindir; üniversitenin güncel kurallarını ve ders syllabus’ını ayrıca kontrol et.','Results are estimates based on your inputs; check current university rules and your course syllabus.'],
    ['Menü','Menu'],['Gezinme','Navigation'],['Tercihler','Preferences'],['Görünüm','Appearance'],
    ['su.grades ana sayfa','su.grades home'],['Ana menü','Main menu'],['Ana sayfa','Home'],
    ['01 / DERS','01 / COURSE'],['03 / MEZUNİYET','03 / GRADUATION'],
    ['Sınav ve ödev notlarını gir, tahmini sonucunu gör.','Enter exam and assignment scores to see your estimated result.'],
    ['Derslerini ve kredilerini ekle, ortalamanı hesapla.','Add your courses and credits to calculate your GPA.'],
    ['Dönemlerini bir araya getir, genel ortalamanı planla.','Bring your semesters together and plan your cumulative GPA.'],
    ['Hesaplamaya başla →','Start calculating →'],['Hesaplama aracı','Calculator'],
    ['Notlarını ve ağırlıklarını girerek sonucunu gör.','Enter your scores and weights to see your result.'],
    ['Derslerini ekle, kredi ağırlıklı ortalamanı öğren.','Add your courses to see your credit-weighted GPA.'],
    ['Dönem ortalamalarınla mezuniyetini planla.','Plan your graduation with your semester averages.'],
    ['Dönem ortalamalarını gir','Enter semester averages'],
    ['Dört ödevin ağırlıklı kategori notunu gir. Ayrı ayrı eşit ağırlıklı oldukları varsayılmamıştır; özel koşulları kaynak syllabus dosyasından kontrol et.','Enter the weighted score for all four assignments. They are not assumed equally weighted; check the source syllabus file for special conditions.'],
    ['İki vize ve iki ödev için ayrı ayrı ağırlıklı kategori notlarını gir; eşit oldukları varsayılmaz. Bonus ve özel F koşulları otomatik uygulanmaz.','Enter separate weighted category scores for both midterms and both assignments; they are not assumed equally weighted. Bonus points and special F conditions are not applied automatically.'],
    ['İki ödevin ağırlıklı kategori notu','Weighted score for both assignments'],
    ['Hazır şablonların kaynak dönemini ve dersinin güncel syllabus’ını kontrol et.','Check each template’s source semester and your current syllabus.'],
    ['Resmî syllabus aç ↗','Open official syllabus ↗'],['Dersin kaynak sayfası ↗','Course source page ↗'],
    ['Kaynak dönemi: 2025–2026 Güz. Giriş gerekebilir; ders veya şube yayımlanmamış olabilir.','Source semester: Fall 2025–2026. Login may be required; the course or section may not have been published.'],
    ['Kaynak dönemi: 2026–2027 Güz. Giriş gerekebilir; ders veya şube yayımlanmamış olabilir.','Source semester: Fall 2026–2027. Login may be required; the course or section may not have been published.'],
    ['İki vizenin ağırlıklı kategori notu','Weighted score for both midterms'],
    ['İki vizenin ağırlıklı kategori notunu gir. Sınavların tek tek ağırlıklarının eşit olduğu varsayılmamıştır. Syllabus ve ders duyurularındaki özel koşulları kontrol et.','Enter the weighted score for both midterms. The individual exam weights are not assumed to be equal. Check the syllabus and course announcements for special conditions.'],
    ['İki vizenin ağırlıklı kategori notunu, üç ödev ve üç quizin her birinden en iyi ikisinin ortalamasını gir. Devam bonusu otomatik uygulanmaz.','Enter the weighted midterm category score and the average of the best two out of three assignments and quizzes. The attendance bonus is not applied automatically.'],
    ['Dönem ve şubene ait güncel syllabusı ve özel koşulları kontrol et.','Check the current syllabus and special conditions for your semester and section.'],
    ['Laboratuvar puanını kendin 16 üzerinden 100’lük ölçeğe dönüştürerek gir. İki vizenin ağırlıklı kategori notunu gir; eşit oldukları varsayılmaz. Devam ve sınavlara ilişkin NA ve başarısızlık koşulları otomatik uygulanmaz.','Convert your lab score out of 16 to a score out of 100 yourself. Enter the weighted score for both midterms; they are not assumed equal. Attendance and exam NA and failure conditions are not applied automatically.'],
    ['Laboratuvar kategori notu (100 üzerinden)','Lab category score (out of 100)'],
    ['Katılım ve quiz','Participation and quiz'],['Grup projesi','Group project'],['Laboratuvar','Laboratory'],
    ['Ödev kategorisi','Assignment category'],['En iyi 2 ödev ortalaması','Average of best 2 assignments'],
    ['En iyi 2 quiz ortalaması','Average of best 2 quizzes'],['Katılım','Participation'],
    ['Mezuniyet ortalaması','Graduation average'],
    ['Her dönem için dönem GPA’ni ve GPA hesabına dahil SÜ kredini gir. Henüz tamamlamadığın dönemleri boş bırakabilirsin.','Enter your semester GPA and SU credits counted towards GPA for each semester. You can leave unfinished semesters blank.'],
    ['+ Yaz veya ek dönem ekle','+ Add summer or extra semester'],
    ['Tümünü temizle','Clear all'],
    ['Bu GPA ile planla →','Plan with this GPA →'],
    ['Final hedefini planla →','Plan final exam target →'],
    ['Bu şablonu su.grades’le paylaş ve destekte bulun','Share this template with su.grades to help out'],
    ['Sadece GPA’ya dahil SÜ kredilerini gir; F ve GPA’ya dahil NA dersleri de hesaba katılır. P, S, U, T ve W notlu dersleri kredi toplamına ekleme.','Enter only SU credits counted towards GPA, including F and GPA-eligible NA courses. Exclude credits for P, S, U, T and W grades.'],
    ['Tahmini mezuniyet ortalaması','Estimated graduation average'],['Genel GPA','Cumulative GPA'],
    ['Hesaplamak için dönem bilgilerini gir.','Enter semester details to calculate.'],
    ['Bu sonuç girilen dönemlerin kredi ağırlıklı tahminidir. Tekrarlanan veya ikame edilen derslerin eski notları dönem GPA’larında kalır; bu yüzden sonuç resmî genel GPA’dan farklı olabilir. Yuvarlama da küçük fark yaratabilir. Kesin sonuç için transkriptini kontrol et; program ortalaması ayrıca hesaplanır. ','This is a credit-weighted estimate from the semesters entered. Old grades for repeated or substituted courses remain in semester GPAs, so the result may differ from the official cumulative GPA. Rounding can also cause small differences. Check your transcript for the official result; the program GPA is calculated separately. '],
    ['Üniversitenin not sistemi ↗','University grading system ↗'],
    ['Dönem GPA','Semester GPA'],['GPA kredisi','GPA credits'],
    ['Güz dönemi','Fall semester'],['Bahar dönemi','Spring semester'],['Ek dönem','Extra semester'],['Ek dönemi sil','Remove extra semester'],
    ['Dolu satırlarda GPA 0–4 arasında ve kredi sıfırdan büyük olmalı; iki alanı da doldur.','For each entered semester, fill both fields: GPA must be between 0 and 4 and credits must be greater than zero.'],
    ['Girilen dönemlerin kredi ağırlıklı tahmini','Credit-weighted estimate of entered semesters'],
    ['1. yıl','Year 1'],['2. yıl','Year 2'],['3. yıl','Year 3'],['4. yıl','Year 4'],
    ['Tüm derslerde ara veya seç','Search or choose any course'],
    ['Hazır syllabus şablonu bulunmayan derslerde ağırlıkları kendin girersin.','For courses without a syllabus template, enter the weights yourself.'],
    ['Ders ara veya seç','Search or choose a course'],['Ders kodu veya adıyla arayabilirsin.','Search by course code or name.'],
    ['Ders ara','Search courses'],['Örn. CS 201 veya Calculus','e.g. CS 201 or Calculus'],['Kapat','Close'],
    ['Bildirim gönder','Report an issue'],['Sorun bildir','Report an issue'],
    ['Bir hata veya öneri paylaş. Yanıt almak istersen e-posta adresini ekleyebilirsin.','Share a problem or suggestion. Add your email address if you would like a reply.'],
    ['Mesajın','Your message'],['Karşılaştığın sorunu anlat...','Describe the issue...'],
    ['E-posta adresin (isteğe bağlı)','Your email address (optional)'],
    ['Gönderdiğin bilgiler FormSubmit aracılığıyla iletilir; FormSubmit bildirimleri 30 gün saklar. Gönderim FormSubmit sayfasında tamamlanır. Hassas bilgilerini paylaşma.','Your submission is sent through FormSubmit, which retains submissions for 30 days. Submission is completed on the FormSubmit site. Do not share sensitive information.'],
    ['Gönder','Send'],['Vazgeç','Cancel'],
    ['Kendi dersini oluştur','Create your own course'],
    ['Syllabus’taki değerlendirmeleri ve yüzde ağırlıklarını gir. Ağırlıkların toplamı %100 olmalı. Devam, bonus, çan ve özel F/NA kuralları otomatik uygulanmaz.','Enter assessment components and their percentage weights from your syllabus. Weights must total 100%. Attendance, bonus points, grading curves and special F/NA rules are not applied automatically.'],
    ['Ders kodunu girersen sonucu GPA hesabına ekleyebilirsin. Yukarıdaki arama düğmesinden katalogdan da seçebilirsin.','Enter the course code to add the result to your GPA. You can also choose from the catalog using the search button above.'],
    ['Ders kodu','Course code'],['Değerlendirme adı','Assessment name'],['Değerlendirme notu','Assessment score'],
    ['Değerlendirmeyi sil','Remove assessment'],['Değerlendirme ekle','Add assessment'],['Değerlendirme','Assessment'],
    ['Ağırlık yüzdesi','Weight percentage'],['Ağırlık %','Weight %'],['Örn. CS 201','e.g. CS 201'],['Örn. Vize','e.g. Midterm'],
    ['Ağırlıkları kontrol et','Check the weights'],
    ['Ağırlıkların toplamı %100 olmalı; notlar ve ağırlıklar 0–100 arasında olmalı.','Weights must total 100%; scores and weights must be between 0 and 100.'],
    [' GPA hesabına eklemek için ders kodunu gir.',' Enter the course code to add this result to your GPA.'],
    ['Gezi videosu en fazla 5 puanlık bonus sağlayabilir. Syllabus’taki harf tablosunda tekrarlar bulunduğundan gösterilen harf örnek ölçeğe dayanan bir tahmindir.','The excursion video may add up to 5 bonus points. The syllabus letter-grade table contains repeated entries, so the displayed letter is an estimate based on an example scale.'],
    ['Bağımsız öğrenci aracı · Made by Sunguralp. Üniversitenin resmî uygulaması değildir. Notlar cihazında hesaplanır. Paylaşım bağlantısı oluşturursan bilgiler bağlantıda yer alır. ','Independent student tool · Made by Sunguralp. Not an official university application. Grades are calculated on your device. Information is included in any share link you create. '],
    ['Daha az hesap, daha çok odak','Less calculation, more focus'],
    ['Sabancı öğrencileri için','For Sabancı students'],
    ['Notlarını bil,','Know your grades,'],['dönemini planla.','plan your semester.'],
    ['Ders notu','Course grade'],['GPA hesapla','Calculate GPA'],['Dersini seç','Choose your course'],
    ['Ders','Course'],['Tahmini sonuç','Estimated result'],['Şu anki durumun','Your current standing'],
    ['Notlarını girmeye başla','Start entering your scores'],
    ['Boş bırakılan alanlar sıfır sayılmaz. Girdiğin notların ağırlıklı ortalaması gösterilir.','Blank fields are not counted as zero. The weighted average of your entered scores is shown.'],
    ['TAHMİNİ HARF NOTU','ESTIMATED LETTER GRADE'],
    ['Notlarını girerek tahmini harf notunu gör.','Enter your scores to see an estimated letter grade.'],
    ['GPA hesabına ekle →','Add to GPA →'],
    ['Harf notu sınırlarını düzenle','Edit letter grade thresholds'],
    ['Her harf için alt sınırı gir. Bu ölçek tahmindir; dersin resmî sınırlarını biliyorsan değiştirebilirsin.','Enter the minimum score for each letter. This scale is an estimate; change it if you know the official thresholds for your course.'],
    ['Derslerini ekle','Add your courses'],
    ['Ders kodu veya adı','Course code or name'],['SÜ kredisi','SU credits'],['Harf notu','Letter grade'],['+ Ders ekle','+ Add course'],
    ['659 ders üniversitenin lisans kataloğundan alınmıştır (12 Kasım 2026). Beş dersin kredisi doğrulanamadı; elle gir. Krediler dönemlere göre değişebilir; kendi ders döneminle karşılaştır. ','659 courses are sourced from the university’s undergraduate catalog (November 12, 2026). Credits for five courses could not be verified; enter them manually. Credits may change by term; check them against your own term. '],
    ['Kaynağı kontrol et ↗','Check the source ↗'],
    [' Listede olmayan derslerin kredisini elle gir. Genel GPA için ilgili tüm derslerini ekle; tekrar edilen derslerde son notu kullan. Bu araç resmî transkript yerine geçmez.',' Enter credits manually for unlisted courses. For cumulative GPA, include all relevant courses; use the latest grade for repeated courses. This tool is not an official transcript.'],
    ['Kredi ağırlıklı ortalama','Credit-weighted average'],['Ders ekleyerek başla','Start by adding a course'],
    ['Ders hesaplayıcısından aktarılan notlar tahminidir. Çan eğrisi, devam ve özel sınav koşulları kesin sonuçları değiştirebilir.','Grades transferred from the course calculator are estimates. Grading curves, attendance and special exam rules may change the final result.'],
    ['Resmî not katsayıları ↗','Official grade points ↗'],
    ['5 quizin toplam ağırlığı %16. Quizlerin eşit ağırlığı syllabus’ta açıkça belirtilmediğinden ilgili ortalamayı gir. Harf notu sınırları belirtilmemiştir.','The five quizzes account for 16% in total. The syllabus does not specify equal quiz weights, so enter the applicable average. Letter grade thresholds are not specified.'],
    ['Syllabus’taki ağırlıklar toplam %105 ediyor. Aşağıdaki sonuç bu ağırlıklarla doğrudan hesaplanır; öğretim görevlisinden doğrula. Harf sınırları belirtilmemiştir. Başarısızlık ve iki katılım puanının da sıfır olması NA sonucuna yol açabilir.','The syllabus weights add up to 105%. The result uses these weights directly; confirm them with your instructor. Letter grade thresholds are not specified. Failing with zero points in both participation categories may result in NA.'],
    ['5 quiz ve 2 ödevin kategori ortalamalarını gir. Syllabus’ta harf sınırları var; ondalıkların yuvarlanması ve NA koşullarındaki ifade belirsiz olduğundan harf notunu öğretim görevlisinden doğrula.','Enter category averages for the five quizzes and two assignments. The syllabus lists letter grade thresholds, but decimal rounding and the wording of the NA conditions are unclear; confirm your grade with your instructor.'],
    ['En yüksek dört kısa quizin ortalamasını gir. Bonus 0–3 not puanıdır. Beş hafta mazeretsiz devamsızlık NA ile sonuçlanır. Harf sınırlarında kesirli notların yuvarlanması belirtilmemiştir.','Enter the average of your best four short quizzes. The bonus adds 0–3 points. Five weeks of unexcused absence results in NA. Rounding of fractional scores at letter-grade boundaries is unspecified.'],
    ['Ders katılımı · en iyi 5 quiz','Lecture participation · best 5 quizzes'],
    ['Ders katılımı · Top Hat (ALS)','Lecture participation · Top Hat (ALS)'],
    ['Katılım puanı · 15+ puan = tam puan','Participation points · 15+ pts = full credit'],
    ['Katılım bonusu · 0–5 puan','Participation bonus · 0–5 points'],
    ['Laboratuvar · en iyi 4 / 5','Laboratory · best 4 of 5'],
    ['Ödev ve lab kategorisi','Assignment and lab category'],
    ['Recitation katılımı · en iyi 8','Recitation participation · best 8'],
    ['Recitation quiz · en düşük 3 çıkarılmış','Recitation quiz · lowest 3 dropped'],
    ['Recitation katılımı','Recitation attendance'],
    ['Ders katılımı','Lecture attendance'],
    ['Bireysel proje','Individual project'],
    ['Yazılı rapor','Written report'],
    ['Sunum','Presentation'],
    ['Devam','Attendance'],
    ['Ödev','Assignment'],
    ['Gezi videosu bonusu · 0–5 puan','Excursion video bonus · 0–5 points'],
    ['Aktif katılım','Active participation'],['Ara sınav','Midterm'],['Tez cümlesi','Thesis statement'],
    ['En yüksek 4 kısa quiz ortalaması','Average of best 4 short quizzes'],
    ['2 uzun quiz ortalaması','Average of 2 long quizzes'],
    ['Bonus ödev · 0–3 puan','Bonus assignment · 0–3 points'],
    ['Virtual Lecture · en düşük 3 çıkarılmış','Virtual Lecture · lowest 3 dropped'],
    ['Active Lecture · ham katılım yüzdesi','Active Lecture · raw participation percentage'],
    ['Recitation · ham katılım yüzdesi','Recitation · raw participation percentage'],
    ['Ödev ortalaması','Assignment average'],['Quiz ortalaması','Quiz average'],
    ['Vize 1','Midterm 1'],['Vize 2','Midterm 2'],['Vize','Midterm'],['2026 Güz','Fall 2026'],['2025 Güz','Fall 2025'],
    ['Doğrudan ek puan','Direct bonus points'],['Geçerli bir not gir','Enter a valid score'],
    ['Her not belirtilen aralıkta olmalı.','Each score must be within the specified range.'],
    ['100 üzerinden ağırlıklı puan','Weighted score out of 100'],
    ['Girilen notların ortalaması','Average of entered scores'],
    ['Tüm ana kalemler girildi. ','All main components have been entered. '],
    ['Yuvarlama öncesi sonuçtur. ','This is the unrounded result. '],
    ['Harf notu ve özel koşulları ayrıca doğrula.','Confirm the letter grade and special conditions separately.'],
    ['Tüm ana notlara göre tahmin. ','Estimate based on all main scores. '],
    ['Sadece girilen notların ortalamasına göre geçici tahmin; eksik notlar sonucu değiştirir. ','Provisional estimate based only on entered scores; missing scores will change the result. '],
    ['Başlangıç sınırları syllabus tablosuna dayanır; kesirli puanlar için yuvarlama belirsiz. ','Default thresholds are based on the syllabus; rounding of fractional scores is unclear. '],
    ['Başlangıç sınırları örnek ölçektir; bu dersin resmî sınırları olarak doğrulanmamıştır. ','Default thresholds are an example scale and have not been verified as official for this course. '],
    ['Çan, devam ve özel F/NA koşulları uygulanmaz.','Grading curves, attendance and special F/NA conditions are not applied.'],
    ['Sınırlar 0–100 arasında ve büyükten küçüğe olmalı.','Thresholds must be between 0 and 100 and in descending order.'],
    ['Önce harf sınırlarını düzelt.','Correct the letter-grade thresholds first.'],
    [' · tahmini not içeriyor',' · includes estimated grades'],
    ['Dersi sil','Remove course'],['Örn. IF 100','e.g. IF 100'],['Seç','Select']
  ];
  pairs.sort((a,b)=>b[0].length-a[0].length);

  function english(s){
    const catalogTotal=s.match(/^Arama listesinde (\d+) seçenek var; buna katalog dışındaki ek ders kodları da dahildir\.$/);
    if(catalogTotal)return `The search list has ${catalogTotal[1]} options, including additional course codes outside the catalog.`;
    const matches=s.match(/^(\d+) ders bulundu$/);
    if(matches)return `${matches[1]} courses found`;
    const rawOut=s.match(/^(\d+) üzerinden ham ağırlıklı puan$/);
    if(rawOut)return `Raw weighted score out of ${rawOut[1]}`;
    if(s.trim()==='Not')return s.replace('Not','Score');
    const m=s.match(/^Şu ana kadar %(\d+(?:[.,]\d+)?) ağırlığında not girdin\. Eksik kalemler hesaba katılmaz; bonus yalnızca tüm ana kalemler girildiğinde eklenir\.$/);
    if(m)return `You have entered scores for ${m[1]}% of the course weight. Missing components are excluded; bonus points are added only when all main components are entered.`;
    const n=s.match(/^([\d.,]+) S[ÜU] kredisi üzerinden( · tahmini not içeriyor)?$/);
    if(n)return `${n[1]} SU credits${n[2]?' · includes estimated grades':''}`;
    const w=s.match(/^Ağırlık %(\d+(?:[.,]\d+)?)$/);
    if(w)return `Weight ${w[1]}%`;
    const a=s.match(/^([ABCDF][+−]?) alt sınırı$/);
    if(a)return `${a[1]} minimum score`;
    let out=s;
    for(const [tr,en] of pairs){if(out.includes(tr))out=out.split(tr).join(en)}
    return out;
  }

  let language=document.documentElement.lang==='en'?'en':'tr';
  const texts=new WeakMap(), attrs=new WeakMap();
  let pending=false;

  function isSkipped(node){
    const el=node.nodeType===1?node:node.parentElement;
    if(!el)return true;
    if(/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|CODE|PRE)$/.test(el.tagName))return true;
    return Boolean(el.closest('[data-no-translate]'));
  }

  function renderText(node){
    let old=texts.get(node), current=node.nodeValue;
    if(!old||old.rendered!==current)old={original:current,rendered:current};
    let next=language==='en'?english(old.original):old.original;
    if(current!==next)node.nodeValue=next;
    old.rendered=next;
    texts.set(node,old);
  }

  function renderAttr(el,key){
    if(isSkipped(el))return;
    let current=el.getAttribute(key);
    if(current===null)return;
    let state=attrs.get(el)||{};
    let old=state[key];
    if(!old||old.rendered!==current)old={original:current,rendered:current};
    let next=language==='en'?english(old.original):old.original;
    if(current!==next)el.setAttribute(key,next);
    old.rendered=next;
    state[key]=old;
    attrs.set(el,state);
  }

  function render(){
    pending=false;
    if(document.documentElement.lang!==language)document.documentElement.lang=language;
    const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{
      acceptNode(n){return isSkipped(n)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}
    });
    while(w.nextNode())renderText(w.currentNode);
    document.body.querySelectorAll('[placeholder],[aria-label]').forEach(el=>{
      renderAttr(el,'placeholder');
      renderAttr(el,'aria-label');
    });
  }

  function schedule(){if(!pending){pending=true;queueMicrotask(render)}}

  window.suSetLanguage=function(lang){
    language=lang==='en'?'en':'tr';
    render();
    window.dispatchEvent(new CustomEvent('su:langchange',{detail:{lang:language}}));
  };
  window.suTranslationRefresh=render;

  new MutationObserver(mutations=>{
    for(const m of mutations){
      if(!isSkipped(m.target)){schedule();return}
    }
  }).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','aria-label']});

  if(language==='en')render();
})();
