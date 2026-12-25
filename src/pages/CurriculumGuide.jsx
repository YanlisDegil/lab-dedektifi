import React, { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiBookOpen, FiSearch, FiArrowUpRight, FiCheckCircle, FiAlertCircle, FiLayers } from 'react-icons/fi'

const subjects = [
  {
    id: 'fizik',
    name: 'Fizik',
    color: 'sky',
    grades: [
      { grade: '9', units: 'Fizik bilimi ve kariyer keşfi · Kuvvet ve hareket · Akışkanlar · Enerji', fit: 'partial', current: ['Sarkaç ve atış hareketi', 'Temel mekanik görselleştirmeleri'], gaps: ['Hareket grafikleri ve sabit ivmeli hareket', 'Katı, sıvı ve gaz basıncı', 'Kaldırma kuvveti ve yoğunluk karşılaştırması', 'İş, enerji ve güç dönüşümleri'], ideas: ['Hareket grafiği laboratuvarı: konum-zaman ve hız-zaman grafiklerini karşılaştır', 'Basınç laboratuvarı: yüzey alanı ve kuvvetin basınca etkisini incele', 'Kaldırma kuvveti laboratuvarı: farklı yoğunluktaki cisimlerin sıvı içindeki davranışını karşılaştır', 'Enerji laboratuvarı: potansiyel ve kinetik enerji dönüşümünü gözlemle'], route: '/fizik', label: 'Fizik Laboratuvarı' },
      { grade: '10', units: 'Kuvvet ve hareket · Enerji · Elektrik · Dalgalar', fit: 'partial', current: ['Seri-paralel devreler', 'Dalga mekaniği', 'Atış hareketi'], gaps: ['İş, enerji, güç ve verim ölçümü', 'Elektriksel enerji ve güç hesapları', 'Dalga boyu-frekans-hız ilişkisini ölçümle keşfet', 'Yansıma ve kırılma için optik deneyleri'], ideas: ['Enerji ve verim simülatörü: farklı sistemlerin enerji dönüşümünü kıyasla', 'Devre ölçüm masası: akım, gerilim ve direnci birlikte incele', 'Dalga laboratuvarı: frekans ve dalga boyu değişimini gözlemle', 'Optik tezgâhı: ışığın yansıma ve kırılmasını dene'], route: '/fizik', label: 'Fizik Laboratuvarı' },
      { grade: '11', units: '2026 TYMM 11. sınıf programı · Okulun yıllık planındaki tema ve öğrenme çıktıları', fit: 'partial', current: ['Elektrik devreleri', 'Manyetizma'], gaps: ['Vektör ve hareket analizleri', 'Manyetik alan çizgileri ve elektromanyetik indüksiyon', 'Ayna ve merceklerde görüntü oluşumu', 'Elektriksel alan ve potansiyel ilişkisi'], ideas: ['Manyetik alan haritalama simülasyonu', 'Elektromanyetik indüksiyon keşif düzeneği', 'Ayna-mercek ışın çizim laboratuvarı', 'İki boyutlu vektör ve hareket analiz aracı'], route: '/fizik', label: 'Fizik Laboratuvarı' },
      { grade: '12', units: 'Kuvvet ve hareket · Enerji · Dalgalar · Madde ve doğası', fit: 'low', current: ['Dalga ve atış hareketi için temel görseller'], gaps: ['Basit harmonik hareket ve çembersel hareket', 'Dalga girişimi ve kırınımı', 'Atom fiziği ve radyoaktivite kavram modelleri', 'Modern fizik ve teknoloji uygulamaları'], ideas: ['Basit harmonik hareket laboratuvarı', 'Dalga girişimi ve kırınımı görselleştiricisi', 'Atom modeli ve spektrum inceleme aracı', 'Modern teknoloji vaka/etkileşim modülü'], route: '/fizik', label: 'Fizik Laboratuvarı' },
    ],
  },
  {
    id: 'kimya',
    name: 'Kimya',
    color: 'emerald',
    grades: [
      { grade: '9', units: 'Kimyanın temel kavramları · Atom ve periyodik sistem · Kimyasal etkileşimler · Sürdürülebilirlik', fit: 'partial', current: ['118 element için Bohr atom modeli', 'Kimyasal tepkime görselleri'], gaps: ['Atomun yapısı ve elektron dizilimi için bilimsel model', 'Periyodik özellikleri karşılaştırma', 'Kimyasal bağ ve etkileşimleri karşılaştırma', 'Günlük yaşam ve sürdürülebilirlik bağlamında madde incelemesi'], ideas: ['Atom modeli karşılaştırıcısı: katman modeli ile orbital modelinin sınırlarını açıkla', 'Periyodik eğilimler tablosu: atom yarıçapı ve iyonlaşma enerjisini görselleştir', 'Molekül geometrisi ve bağ polarlığı modeli', 'Su ve karbon ayak izi mini laboratuvarı'], route: '/kimya', label: 'Kimya Laboratuvarı' },
      { grade: '10', units: 'Kimyasal hesaplamalar · Karışımlar · Asitler, bazlar ve tuzlar · Kimya her yerde', fit: 'partial', current: ['pH ve madde karıştırma', 'Büretli titrasyon', 'Kimyasal tepkimeler'], gaps: ['Mol-kütle-tanecik sayısı dönüşümleri', 'Tepkime denkleştirme ve stokiyometri', 'Karışımları ayırma yöntemleri', 'Çözünürlük ve derişim ilişkisi'], ideas: ['Mol hesaplama ve tepkime oranı laboratuvarı', 'Karışım ayırma simülatörü: süzme, damıtma, ayırma hunisi ve kromatografi', 'Derişim ve çözünürlük keşif aracı', 'Günlük ürün etiketlerinden kimya analizi'], route: '/kimya', label: 'Kimya Laboratuvarı' },
      { grade: '11', units: '2026 TYMM 11. sınıf programı · Okulun yıllık planındaki tema ve öğrenme çıktıları', fit: 'low', current: ['Atom modelleri', 'Tepkime animasyonları', 'pH ve titrasyonun temel görünümü'], gaps: ['Orbital ve kuantum sayıları görselleştirmesi', 'Gaz yasaları ve kinetik teori', 'Tepkime entalpisi ve kalorimetri', 'Tepkime hızı ve kimyasal denge'], ideas: ['Gaz yasaları etkileşimli deney masası', 'Kalorimetri ve enerji profili simülatörü', 'Tepkime hızı: sıcaklık, derişim ve yüzey alanı değişkenleri', 'Dengeye etki eden değişkenleri keşfetme'], route: '/kimya', label: 'Kimya Laboratuvarı' },
      { grade: '12', units: 'Kimya ve elektrik · Karbon kimyası · Organik bileşikler · Enerji kaynakları', fit: 'low', current: ['Element ve atom modelleri'], gaps: ['Elektrokimyasal hücre ve pil modeli', 'Organik bileşiklerin yapı ve izomerliği', 'Polimerler ve günlük yaşam malzemeleri', 'Enerji kaynakları ve yeşil kimya karşılaştırması'], ideas: ['Galvanik hücre ve elektroliz kavram simülatörü', 'Organik molekül yapı oluşturucu', 'Polimer zinciri ve malzeme özellikleri modeli', 'Enerji kaynağı ve çevresel etki karşılaştırması'], route: '/kimya', label: 'Kimya Laboratuvarı' },
    ],
  },
  {
    id: 'biyoloji',
    name: 'Biyoloji',
    color: 'violet',
    grades: [
      { grade: '9', units: 'Yaşam · Organizasyon', fit: 'partial', current: ['Hayvan ve bitki hücresi 3D modelleri', 'Organeller ve çekirdek yapısı'], gaps: ['Canlıların ortak özelliklerini veriyle inceleme', 'Biyomoleküllerin yapı ve görevleri', 'Hücre zarından madde geçişi', 'Hücre-doku-organ-sistem organizasyonu'], ideas: ['Hücre zarı taşınım laboratuvarı: difüzyon ve osmozu modelle', 'Biyomolekül eşleştirme ve yapı modeli', 'Hücreden organizmaya ölçekli organizasyon gezgini', 'Mikroskop görüntüsü yorumlama etkinliği'], route: '/biyoloji', label: 'Biyoloji Laboratuvarı' },
      { grade: '10', units: 'Hücre bölünmeleri · Kalıtımın genel ilkeleri · Ekosistem ekolojisi ve güncel dünya sorunları', fit: 'partial', current: ['Mitoz bölünme animasyonu', 'DNA çift sarmalı'], gaps: ['Mayoz bölünme ve mitoz karşılaştırması', 'Kalıtım, çaprazlama ve olasılık', 'DNA eşlenmesinin aşamaları', 'Ekosistem, madde döngüleri ve popülasyon dinamikleri'], ideas: ['Mitoz-mayoz karşılaştırma laboratuvarı', 'Basit kalıtım çaprazlama simülatörü', 'DNA eşlenmesi adım adım modelleme', 'Besin ağı ve popülasyon değişimi simülatörü'], route: '/biyoloji', label: 'Biyoloji Laboratuvarı' },
      { grade: '11', units: '2026 TYMM 11. sınıf programı · Okulun yıllık planındaki tema ve öğrenme çıktıları', fit: 'low', current: ['Hücre ve organel modelleri'], gaps: ['Dolaşım, solunum, sindirim ve boşaltım sistemleri', 'Sinirsel ve hormonal kontrol', 'Komünite etkileşimleri ve popülasyon değişimleri'], ideas: ['İnsan sistemleri etkileşimli anatomi atlası', 'Homeostazi ve geri bildirim döngüsü simülatörü', 'Popülasyon büyüme ve türler arası etkileşim modeli'], route: '/biyoloji', label: 'Biyoloji Laboratuvarı' },
      { grade: '12', units: 'Genden proteine · Canlılarda enerji dönüşümleri · Bitki biyolojisi · Canlılar ve çevre', fit: 'low', current: ['DNA modeli', 'Bitki hücresi ve kloroplast modeli'], gaps: ['Protein sentezi ve gen ifadesi', 'Fotosentez ve hücresel solunum', 'Bitkilerde taşıma ve hormonlar', 'Çevre sorunları ve sürdürülebilirlik'], ideas: ['Transkripsiyon-translasyon etkileşimli modeli', 'Fotosentez ve solunum madde/enerji akış modeli', 'Bitkide su taşınması ve stomaların kontrolü', 'Ekolojik ayak izi ve biyolojik çeşitlilik veri etkinliği'], route: '/biyoloji', label: 'Biyoloji Laboratuvarı' },
    ],
  },
]

const fitLabels = {
  good: { label: 'Güçlü eşleşme', className: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' },
  partial: { label: 'Kısmi eşleşme', className: 'bg-amber-500/10 text-amber-300 border-amber-500/20' },
  low: { label: 'Büyük ölçüde eksik', className: 'bg-rose-500/10 text-rose-300 border-rose-500/20' },
}

export default function CurriculumGuide() {
  const [grade, setGrade] = useState('all')
  const [subject, setSubject] = useState('all')
  const [query, setQuery] = useState('')
  const filtered = useMemo(() => subjects
    .filter((item) => subject === 'all' || item.id === subject)
    .flatMap((item) => item.grades
      .filter((entry) => grade === 'all' || entry.grade === grade)
      .map((entry) => ({ ...entry, subject: item.name, subjectId: item.id, color: item.color }))
    )
    .filter((entry) => {
      const haystack = [entry.subject, entry.grade, entry.units, ...entry.current, ...entry.gaps, ...entry.ideas].join(' ').toLocaleLowerCase('tr')
      return haystack.includes(query.toLocaleLowerCase('tr'))
    }), [grade, subject, query])

  const totalGaps = subjects.reduce((sum, item) => sum + item.grades.reduce((n, entry) => n + entry.gaps.length, 0), 0)

  return (
    <div className="min-h-screen bg-dark-950 text-white">
      <section className="border-b border-dark-800 bg-gradient-to-br from-slate-950 via-dark-950 to-slate-900 px-4 pb-10 pt-24 sm:px-6 sm:pb-14">
        <div className="mx-auto max-w-6xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-sky-500/20 bg-sky-500/10 px-3 py-1.5 text-xs font-semibold text-sky-300">
            <FiBookOpen /> MEB PROGRAMIYLA KONU EŞLEŞTİRME
          </div>
          <h1 className="max-w-3xl text-3xl font-black tracking-tight sm:text-5xl">Müfredat ve Deney Rehberi</h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300 sm:text-base">
            Laboratuvar Dedektifi'ndeki mevcut araçları ortaöğretim fizik, kimya ve biyoloji konu alanlarıyla karşılaştırır. Eksik kalan uygulamalar için geliştirilebilir sanal deney önerileri sunar.
          </p>
          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4"><div className="text-2xl font-black">3</div><div className="mt-1 text-xs text-slate-400">Fen alanı</div></div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4"><div className="text-2xl font-black">12</div><div className="mt-1 text-xs text-slate-400">Sınıf-ders eşleşmesi</div></div>
            <div className="col-span-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:col-span-1"><div className="text-2xl font-black">{totalGaps}</div><div className="mt-1 text-xs text-slate-400">Önerilen geliştirme başlığı</div></div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="rounded-2xl border border-sky-500/20 bg-sky-500/5 p-4 text-sm leading-6 text-sky-100">
          <strong>Program notu:</strong> 2026-2027 yılında Türkiye Yüzyılı Maarif Modeli ortaöğretimde 9, 10 ve 11. sınıflarda uygulanıyor; 12. sınıfta önceki program devam ediyor. 11. sınıf satırları yeni 2026 programının okul yıllık planıyla eşleştirilmesi gereken geliştirme alanlarını gösterir. Bu sayfa konu düzeyinde bir kapsam analizidir; resmî kazanım kodu veya MEB onayı iddiası taşımaz.
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:grid-cols-[1fr_180px_180px]">
          <label className="relative block">
            <span className="mb-1 block text-xs font-semibold text-slate-400">Konu veya deney ara</span>
            <FiSearch className="pointer-events-none absolute left-3 top-9 text-slate-500" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Örn. basınç, DNA, titrasyon..." className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pl-10 pr-3 text-sm text-white outline-none focus:border-sky-500" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-slate-400">Sınıf</span>
            <select value={grade} onChange={(event) => setGrade(event.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white">
              <option value="all">Tüm sınıflar</option><option value="9">9. sınıf</option><option value="10">10. sınıf</option><option value="11">11. sınıf</option><option value="12">12. sınıf</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-slate-400">Ders</span>
            <select value={subject} onChange={(event) => setSubject(event.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white">
              <option value="all">Tüm dersler</option><option value="fizik">Fizik</option><option value="kimya">Kimya</option><option value="biyoloji">Biyoloji</option>
            </select>
          </label>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Konu eşleştirmesi</h2>
          <span className="text-xs text-slate-500">{filtered.length} sonuç</span>
        </div>

        <div className="mt-4 space-y-4">
          {filtered.map((entry) => {
            const status = fitLabels[entry.fit]
            return (
              <article key={entry.subjectId + entry.grade} className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-4 sm:px-5">
                  <div><div className="text-xs font-semibold uppercase tracking-wider text-slate-500">{entry.grade}. SINIF · {entry.subject}</div><h3 className="mt-1 text-lg font-bold text-white">{entry.units}</h3></div>
                  <span className={`rounded-full border px-3 py-1.5 text-xs font-bold ${status.className}`}>{status.label}</span>
                </div>
                <div className="grid gap-5 p-4 sm:grid-cols-2 sm:p-5">
                  <div>
                    <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-emerald-300"><FiCheckCircle /> Sitede bulunanlar</h4>
                    <ul className="space-y-2">{entry.current.map((item) => <li key={item} className="text-sm leading-6 text-slate-300">• {item}</li>)}</ul>
                    <h4 className="mb-2 mt-5 flex items-center gap-2 text-sm font-bold text-rose-300"><FiAlertCircle /> Eksik veya geliştirilmesi gerekenler</h4>
                    <ul className="space-y-2">{entry.gaps.map((item) => <li key={item} className="text-sm leading-6 text-slate-300">• {item}</li>)}</ul>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                    <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-sky-300"><FiLayers /> Önerilen sanal deneyler</h4>
                    <ol className="space-y-3">{entry.ideas.map((item, index) => <li key={item} className="flex gap-3 text-sm leading-6 text-slate-300"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-sky-500/10 text-xs font-bold text-sky-300">{index + 1}</span><span>{item}</span></li>)}</ol>
                    <Link to={entry.route} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-700">{entry.label}<FiArrowUpRight /></Link>
                  </div>
                </div>
              </article>
            )
          })}
          {filtered.length === 0 && <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center text-sm text-slate-400">Bu aramayla eşleşen konu bulunamadı. Arama kelimesini değiştirebilirsin.</div>}
        </div>

        <div className="mt-8 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm leading-6 text-amber-100">
          <strong>Önemli:</strong> Bu sayfa bir kapsam analizi ve geliştirme yol haritasıdır. Mevcut simülasyonların tamamı gerçek laboratuvar deneyinin yerine geçmez. Özellikle ölçüm alma, araç kullanma ve güvenlik becerileri öğretmen gözetimindeki fiziksel uygulamalarla desteklenmelidir.
        </div>

        <div className="mt-8 border-t border-slate-800 pt-6 text-xs leading-6 text-slate-500">
          <strong className="text-slate-400">Resmî kaynaklar:</strong>{' '}
          <a className="text-sky-400 underline" href="https://tymm.meb.gov.tr/ogretim-programlari/ders/fizik-dersi" target="_blank" rel="noreferrer">MEB Fizik</a>{' · '}
          <a className="text-sky-400 underline" href="https://tymm.meb.gov.tr/ogretim-programlari/ders/kimya-dersi" target="_blank" rel="noreferrer">MEB Kimya</a>{' · '}
          <a className="text-sky-400 underline" href="https://tymm.meb.gov.tr/ogretim-programlari/ders/biyoloji-dersi" target="_blank" rel="noreferrer">MEB Biyoloji</a>{' · '}
          <a className="text-sky-400 underline" href="https://tymm.meb.gov.tr/taslak-cerceve-planlari/ortaogretim" target="_blank" rel="noreferrer">2026-2027 ortaöğretim planları</a> · <a className="text-sky-400 underline" href="https://mufredat.meb.gov.tr/Programlar.aspx" target="_blank" rel="noreferrer">MEB 2026 öğretim programları</a>
        </div>
      </section>
    </div>
  )
}
