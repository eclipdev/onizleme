// Bölümler, diyaloglar ve gizli bilgiler. Satır biçimi: [konuşan, metin, saniye]
// Telsiz kuralı: gerçek mürettebat telsizde cümleyi "tamam" ile bitirir. Taklitler bitirmez.
export const LINES = {
  kalkis: [
    ['nick', 'Odyssey 9, ben Nick. Kontrol artık bizde. Sıra sizde çocuklar.', 5],
    ['cdr', 'Kabin basıncı normal. Beş kişiyiz, beşimiz de bağlı.', 4.5],
    ['plt', 'Güdüm sağlam görünüyor.', 3],
    ['fe', 'Gövdede titreşim yok. Şimdilik yani.', 3.5],
  ],
  dolap: [
    ['so', "Nick, kalkanlar devrede. Bir şey daha var: O. Algo'nun dolabı plansız güç çekiyor.", 5.5],
    ['ms', 'Ona bakma Nick. Kalibrasyon aleti. Rotada kalalım.', 4.5],
    ['nick', 'Anlaşıldı. Yolun tadını çıkarın.', 4],
  ],
  aksam: [
    ['anlatici', 'Jüpiter yörüngesine altı yılda varacaklardı. 72 saatte vardılar. Kimse nedenini açıklayamadı.', 7],
    ['anlatici', '28 Ağustos 2011. Yörüngede 155. gün.', 5],
    ['nick', "Yarın Europa'ya iniyorsunuz. Telsiz kuralını unutmayın: her cümle \"tamam\" ile biter. Bitmiyorsa konuşan biz değiliz, tamam.", 8.5],
    ['fe', 'Biz değilsek kim olacak Nick?', 3.5],
  ],
  sofra: [
    ['cdr', 'Yarın inişten önce son sıcak yemek. Herkes otursun.', 4.5],
    ['fe', 'Buna sıcak diyorsan ben de pilotum.', 3.5],
    ['plt', 'İkizim aradı geçen hafta. Sesimi tanımadı. "Sen Foster değilsin" dedi.', 5.5],
    ['so', 'Gecikmedendir. Ses buradan oraya kırk dakikada gidiyor.', 4.5],
    ['ms', 'Ya da ses oraya varana kadar başkasının oluyordur.', 4.5],
    ['fe', 'Bu adamı kim çağırdı sofraya?', 3.5],
    ['cdr', "Nick de burada oturacaktı. Vazgeçti. Yerine bakıyorum bazen.", 5],
    ['so', 'Döndüğümüzde sorarsın.', 3],
    ['cdr', 'Döndüğümüzde.', 3],
  ],
  europa: [
    ['anlatici', '29 Ağustos 2011, 06:10. Europa.', 4.5],
    ['cdr', 'İki kişiden az dolaşan olmasın. Yüzeyde kırk dakikamız var, tamam.', 5],
    ['so', 'Buz burada bin metre. Altı su. Sıvı su, tamam.', 4.5],
  ],
  gub: [['plt', 'G.U.B.7 yayında. Houston artık yerimizi biliyor, tamam.', 4.5]],
  buz: [['so', 'Numune tüpte ısınıyor. Isıtıcı kapalı. Neyse, laboratuvarda bakarım, tamam.', 5.5]],
  iz: [
    ['fe', 'Şuna bakın. Buzda delikler var, hepsi aynı şekilde.', 4],
    ['fe', 'Anahtar deliği gibi. Yüzlercesi.', 3.5],
    ['plt', 'Bunlar aşağıdan yukarı açılmış, tamam.', 4],
  ],
  algo: [
    ['ms', 'Dinleyin. Duyuyor musunuz?', 3.5],
    ['cdr', 'Bir şey duymuyorum. Yarıktan uzaklaş Mateo, tamam.', 4.5],
    ['ms', 'Adımı söylüyorlar.', 3.5],
  ],
  donus: [['cdr', 'Herkes gemiye. Hemen, tamam.', 3.5]],
  kapiAcik: [
    ['cdr', 'Kapı açık. Gir hadi.', 3],
    ['anlatici', 'Hava kilidinde kimse yok. Kapı kendiliğinden kapanıyor.', 5],
    ['so', 'Az önce konuşan bendim diyorsunuz. Ben buradaydım.', 4.5],
  ],
  kapiKapali: [
    ['cdr', 'Açmıyoruz. Beşimiz de içerideyiz.', 4],
    ['anlatici', 'Ses susuyor. Gövdenin altından tırmalama geliyor. Sonra o da kesiliyor.', 5.5],
    ['fe', 'Metali deliyorlar mı yoksa bana mı öyle geldi?', 4],
  ],
  sizinti: [
    ['anlatici', '07:15.', 2.5],
    ['plt', 'Kalkıyoruz. Reaktörü yeniden başlatın, alıcıyı da ayarlayın, tamam.', 5],
    ['nick', 'Odyssey 9, sayım yapar mısınız? Biyometride altı kişi görünüyor, tamam.', 6],
  ],
  kayitSonrasi: [
    ['anlatici', 'Kayıt burada bitiyor. Bundan sonrasını kimse duymadı.', 5],
    ['plt', "Jüpiter bizi çekiyor. Motorlar cevap vermiyor, tamam.", 4.5],
    ['cdr', 'Kapsül kilitli. Şalterler gemiye dağılmış. Açabilen açsın, tamam.', 5],
  ],
  kapsulHazir: [
    ['nick', 'Odyssey 9, kapsül yeşil görünüyor. Kaç kişi biniyorsunuz?', 4.5],
    ['cdr', 'Kapsül tek kişilik Nick.', 4],
  ],
};
// 07:30:00-07:30:39 kara kutu. t: kayıttaki saniye. Kaynaktaki sıra ve saniyeler korunmuştur.
export const TAPE = [
  [0, 'ms', 'YARDIM EDİN! KIES PEŞİMDE!'],
  [3, 'kies', 'KIES! KIES! KIES! O. ALGO! O. ALGO!'],
  [7, 'ms', 'O AL- [sinyal kaybı]'],
  [9, 'fe', 'O NEYDİ ÖYLE?'],
  [11, 'so', 'Alo? Alo? [sinyal kaybı] Alo?'],
  [15, 'plt', 'Havalandırmada bir şey var!'],
  [19, 'fe', 'Az önce bir şey gördüm, ben- [ses kesiliyor]'],
  [24, 'so', 'Silahı al! Silahı al!'],
  [25, 'cdr', 'SİLAH BENDE!'],
  [33, 'cdr', 'DOLDURUYORUM!'],
  [39, 'sistem', '[KAYIT SONU]'],
];
export const MIMIC = [
  'Kamera odasına gelin. Bir şey buldum.',
  'Kargodayım. Yardım edin.',
  'Kapıyı açın. Üşüyorum.',
  'Yanındaki ben değilim.',
  'Işığı kapat. Işık onları çağırıyor.',
  'Buradayım. Arkana bakma.',
];
export const SECRETS = {
  ms: { kalkis: 'Dolabındaki alet kalibrasyon aleti değil. Bir alıcı. Üç aydır sana cevap veren bir şey var.', sizinti: 'Alıcın sustu. Artık cevap vermelerine gerek yok. İçerideler.' },
  so: { kalkis: "Kalkıştan 49 dakika önce rampada biriyle konuşurken fotoğrafın çekildi. Kiminle konuştuğunu ekip bilmiyor.", europa: 'Tüpteki numune kıpırdıyor. Söyleyip söylememek sana kalmış.' },
  plt: { aksam: "1977'de, Uranüs'ün uydusu Cordelia'da bir Walden telsizde uçuş direktörünün sesini duymuş. Direktör o sırada uyuyormuş.", sizinti: 'Gösterge altı kişi diyor. Gösterge bozuk değil.' },
  fe: { europa: 'İnişten beri gövdede bir ritim var. Üç vuruş, sonra iki vuruş.', sizinti: 'Kamera 3 on beş dakika önce bir şey kaydetti. Kamera odasında izleyebilirsin.' },
  cdr: { kalkis: "Nick'i bu göreve sen önerdin. Neden vazgeçtiğini hiç söylemedi.", sizinti: 'Cephanelikte silah var. Anahtarı yalnız sende.' },
};
// Bölüm görevleri. rol: işi iki kat hızlı yapan kişi. iki: mümkünse aynı anda iki kişi ister.
export const TASKS = {
  kalkis: [
    { id: 't_cdr', st: 'k_cdr', ad: 'Yuvarlanma programını başlat', sure: 1.6, rol: 'cdr' },
    { id: 't_plt', st: 'k_plt', ad: 'Gaz kolunu ilerlet', sure: 1.6, rol: 'plt' },
    { id: 't_fe', st: 'k_fe', ad: 'İkinci kademeyi ateşle', sure: 1.6, rol: 'fe' },
    { id: 't_so', st: 'k_so', ad: 'Radyasyon kalkanını aç', sure: 1.6, rol: 'so' },
    { id: 't_ms', st: 'k_ms', ad: 'Yük panelini onayla', sure: 1.6, rol: 'ms' },
  ],
  aksam: [
    { id: 't_kam', st: 'kamera', ad: 'Kamera odasında gece kontrolünü yap', sure: 3, rol: 'fe' },
    { id: 't_alc', st: 'alici', ad: 'Motor bölümündeki alıcıyı onar', sure: 4, rol: 'plt' },
    { id: 't_sof', st: 'sofra', ad: 'Hep birlikte sofraya oturun', sure: 1.5, hepsi: true, sonra: ['t_kam', 't_alc'] },
  ],
  europa: [
    { id: 't_gub', st: 'gub', ad: 'G.U.B.7 işaretçisini kur', sure: 4, rol: 'plt', iki: true },
    { id: 't_buz', st: 'buz', ad: 'Buz numunesi al', sure: 4, rol: 'so' },
    { id: 't_iz', st: 'iz', ad: 'Buzdaki izlere bak', sure: 2, rol: 'fe' },
    { id: 't_alg', st: 'algo', ad: 'Yarığın başına git', sure: 1.5, sonra: ['t_gub', 't_buz', 't_iz'] },
    { id: 't_don', st: 'hava', ad: 'Hava kilidinde toplanın', sure: 1.5, hepsi: true, sonra: ['t_alg'], r: 3 },
  ],
  sizinti: [
    { id: 't_rea', st: 'reaktor', ad: 'Reaktörü yeniden başlat', sure: 5, rol: 'fe', iki: true },
    { id: 't_al2', st: 'alici', ad: 'Alıcıyı ayarla', sure: 4, rol: 'plt' },
    { id: 't_lab', st: 'labist', ad: 'Numuneyi kilitle', sure: 4, rol: 'so' },
    { id: 't_ka3', st: 'kamera', ad: 'Kamera 3 kaydını izle', sure: 3, rol: 'fe', sonra: ['t_rea', 't_al2', 't_lab'] },
  ],
};
export const TAKVIM = {
  kalkis: ['23 MART 2011', '03:14'], aksam: ['28 AĞUSTOS 2011', '21:40'], europa: ['29 AĞUSTOS 2011', '06:10'],
  sizinti: ['29 AĞUSTOS 2011', '07:15'], kayit: ['29 AĞUSTOS 2011', '07:30'], kacis: ['29 AĞUSTOS 2011', '07:31'],
};
