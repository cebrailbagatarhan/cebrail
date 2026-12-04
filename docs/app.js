/* Project facts are kept with their evidence and original repository links.
   Projects marked private have no public repository link. */
(() => {
  "use strict";
  const projects = [
  {
    "accent": "mint",
    "approach": [
      "Multi-head Latent Attention, paylaşımlı ve top-2 yönlendirmeli uzmanlardan oluşan seyrek MoE, Engram tarzı n-gram belleği ve araç çağırma başlığı içeren nedensel bir encoder-decoder. Chinchilla bütçeli, kaldığı yerden devam eden ön eğitim (%70 Türkçe); ardından ajan SFT'si ve doğrulanabilir ödüllerle GRPO.",
      "A causal encoder-decoder with Multi-head Latent Attention, sparse MoE with shared and top-2 routed experts, Engram-style n-gram memory and a tool-call head. Resumable pre-training with a Chinchilla budget (70% Turkish), followed by agent SFT and GRPO with verifiable rewards."
    ],
    "cats": [
      "ai",
      "nlp"
    ],
    "description": [
      "Araç çağırabilen, Türkçe öncelikli bir dil modeli: seyrek MoE, MLA, ön eğitim, ajan SFT'si ve GRPO ile pekiştirmeli öğrenme.",
      "A Turkish-first language model that can call tools: sparse MoE, MLA, pre-training, agent SFT and GRPO reinforcement learning."
    ],
    "evidence": [
      "Devam eden çalışma; kod özel repoda. Mimari ve eğitim hattı CPU testleriyle doğrulanıyor, aktif model için GPU'da ölçülmüş sonuç henüz yok. Yayımlanan sonuç 50M JEPA pilotudur: JEPA'sız model daha iyi çıktığı için JEPA aktif modelden çıkarıldı.",
      "Work in progress; the code is in a private repository. The architecture and training pipeline are covered by CPU tests, but there is no GPU-measured result for the active model yet. The published result is the 50M JEPA pilot: the model without JEPA did better, so JEPA was removed from the active model."
    ],
    "id": "bigg",
    "label": [
      "AJAN DİL MODELİ",
      "AGENT LANGUAGE MODEL"
    ],
    "number": "01",
    "private": true,
    "problem": [
      "Türkçe konuşan ve araç kullanabilen bir ajan modelini sıfırdan, sınırlı GPU bütçesiyle eğitmek.",
      "Training a Turkish-speaking, tool-using agent model from scratch on a limited GPU budget."
    ],
    "repo": "bigg",
    "tags": [
      "PyTorch",
      "MoE",
      "GRPO"
    ],
    "title": "Bigg · Türkçe ajan modeli",
    "titleEn": "Bigg · Turkish agent model"
  },
  {
    "accent": "lime",
    "approach": [
      "Deneyleri; veri, donanım, bütçe, metrik ve asıl kaynak bağlantılarıyla ortak bir arşivde topluyorum.",
      "Organizing experiments around data, hardware, budgets, metrics and original source links."
    ],
    "cats": [
      "ai"
    ],
    "description": [
      "Modellerin arkasındaki hikâye: veri, bütçe, yöntem ve ölçülebilir sonuçlar.",
      "The story behind the models: data, budgets, methods and measurable results."
    ],
    "evidence": [
      "Bigg 50M tek-seed pilotunda, 600 saniyelik eşit bütçede JEPA-off test PPL 272,56; legacy JEPA 342,90. Sonuç yalnızca bu koşullardaki karşılaştırmayı destekliyor.",
      "In a single-seed Bigg 50M pilot with equal 600-second budgets, JEPA-off test PPL was 272.56 versus 342.90 for legacy JEPA. This result supports only this comparison under these conditions."
    ],
    "id": "results",
    "label": [
      "DENEY ARŞİVİ",
      "EXPERIMENT ARCHIVE"
    ],
    "number": "02",
    "problem": [
      "Dağınık model eğitimlerini ve sonuçlarını birlikte değerlendirmek.",
      "Bringing scattered model training runs and their results into one view."
    ],
    "repo": "model-training-results",
    "tags": [
      "LLM",
      "Benchmarks",
      "Python"
    ],
    "title": "Model Training Results"
  },
  {
    "accent": "aqua",
    "approach": [
      "Türkçe Wikipedia metinleriyle Byte-Level BPE tabanlı, 128.000 öğeli bir sözlük eğitildi.",
      "A 128,000-entry Byte-Level BPE vocabulary was trained on Turkish Wikipedia text."
    ],
    "cats": [
      "nlp"
    ],
    "description": [
      "Türkçe metni modelin anlayacağı parçalara dönüştüren 128 bin öğelik BPE sözlüğü.",
      "A 128k-entry BPE vocabulary that turns Turkish text into model-ready tokens."
    ],
    "evidence": [
      "Eğitilmiş 128K tokenizer dosyası ve kullanım örneği mevcut. 32K, 64K ve 128K sözlükleri kelime başına token, ek kapsama ve kodlama hızıyla karşılaştıran betikler hazır; ölçüm sonuçları henüz yayımlanmadı.",
      "A trained 128K tokenizer file and a usage example are available. Scripts comparing 32K, 64K and 128K vocabularies on tokens per word, suffix coverage and encode speed are ready; measured results are not published yet."
    ],
    "id": "tokenizer",
    "label": [
      "TÜRKÇE DOĞAL DİL İŞLEME",
      "TURKISH NLP"
    ],
    "number": "03",
    "problem": [
      "Türkçe metinleri dil modeli çalışmalarında kullanmak üzere tokenize etmek.",
      "Tokenizing Turkish text for language-model experiments."
    ],
    "repo": "TurkishTokenizer",
    "tags": [
      "Python",
      "Tokenizers",
      "BPE"
    ],
    "title": "TurkishTokenizer"
  },
  {
    "accent": "violet",
    "approach": [
      "Qwen2.5-7B-Instruct Türkçe talimat verisiyle QLoRA kullanılarak eğitildi (20,2M eğitilebilir parametre). 32 katmanlı, GQA kullanan 6,1B parametrelik Llama tarzı model tek H100 80GB'ta eğitildi. ModernLLM: RMSNorm, RoPE, GQA, SwiGLU ve KV cache ile sıfırdan yazılmış decoder-only Transformer.",
      "Qwen2.5-7B-Instruct was trained on Turkish instruction data with QLoRA (20.2M trainable parameters). A 32-layer, 6.1B-parameter Llama-style model with GQA was trained on a single H100 80GB. ModernLLM: a decoder-only Transformer written from scratch with RMSNorm, RoPE, GQA, SwiGLU and a KV cache."
    ],
    "cats": [
      "ai",
      "nlp"
    ],
    "description": [
      "Qwen2.5-7B'nin QLoRA ile Türkçe ince ayarı, H100'de 6,1B parametrelik eğitim ve sıfırdan yazılmış 1,1B Transformer.",
      "Turkish QLoRA fine-tuning of Qwen2.5-7B, a 6.1B-parameter run on an H100 and a 1.1B Transformer written from scratch."
    ],
    "evidence": [
      "Qwen QLoRA: 200 adım, eğitim kaybı 0,946; ayrı bir değerlendirme yapılmadı. 6,1B model: 400 adımlık kısa kavram kanıtı (~13,1M token). ModernLLM H100 koşuları kısmi; temiz bir nihai benchmark sunulmuyor.",
      "Qwen QLoRA: 200 steps, training loss 0.946; no separate evaluation yet. 6.1B model: a short 400-step proof of concept (~13.1M tokens). ModernLLM H100 runs are partial; no clean final benchmark is claimed."
    ],
    "id": "modernllm",
    "label": [
      "MİMARİ & EĞİTİM",
      "ARCHITECTURE & TRAINING"
    ],
    "number": "04",
    "problem": [
      "Dil modellerinin mimarisini ve eğitim sürecini uygulayarak anlamak.",
      "Understanding language-model architecture and training through implementation."
    ],
    "repo": "yapay-zeka-sistemi",
    "tags": [
      "PyTorch",
      "LLM",
      "Qwen"
    ],
    "title": "LLM deneyleri",
    "titleEn": "LLM experiments"
  },
  {
    "accent": "gold",
    "approach": [
      "WhatsApp ve mobil uygulama üzerinden ilan; hal fiyatı tahmini, görünür kalite sınıflandırması ve çok dilli ilan çıkarımı. Fiyat modelleri ileri kayan pencereli testlerle (MAE, WAPE, %80 aralık kapsaması) basit yöntemlerle karşılaştırılıyor. Ücretli LLM çağrıları bütçeyle sınırlı.",
      "Listings over WhatsApp and a mobile app; wholesale price forecasting, visible-quality grading and multilingual listing extraction. Price models are compared with simple baselines using rolling-origin backtests (MAE, WAPE, 80% interval coverage). Paid LLM calls are capped by a budget."
    ],
    "cats": [
      "ai",
      "apps"
    ],
    "description": [
      "Üretici ile alıcıyı fiyat tahmini ve ürün kalitesi sınıflandırmasıyla buluşturan tarım platformu. TÜBİTAK BiGG başvurusu.",
      "An agriculture platform matching farmers and buyers with price forecasts and quality grading. Applied to TÜBİTAK BiGG."
    ],
    "evidence": [
      "Gerçek İzmir hal verisinde (2016–2025) aday fiyat modeli en basit 'son değer' yönteminin gerisinde kaldı; bu sonuç raporlandı ve özellik varsayılan olarak kapalı tutuldu. TÜBİTAK 1812 BiGG ön jürisine Kasım 2026'da sunuldu. Kod özel repoda.",
      "On real İzmir wholesale market data (2016–2025) the candidate price model did worse than the simple last-value baseline; this was reported and the feature is off by default. Presented to the TÜBİTAK 1812 BiGG pre-jury in November 2026. The code is in a private repository."
    ],
    "id": "hasatyol",
    "label": [
      "TARIMDA YAPAY ZEKÂ",
      "AI FOR AGRICULTURE"
    ],
    "number": "05",
    "private": true,
    "problem": [
      "Üreticinin ürününü doğru fiyattan ve doğru alıcıya satmasını kolaylaştırmak.",
      "Helping farmers sell their produce to the right buyer at the right price."
    ],
    "repo": "hasatyol",
    "tags": [
      "FastAPI",
      "Forecasting",
      "Expo"
    ],
    "title": "HASATYOL"
  },
  {
    "accent": "coral",
    "approach": [
      "Netsis'ten yalnızca okuma sorgularıyla satış hareketleri çekiliyor. Her ürün için ETS, Croston ve hareketli ortalama yöntemleri geriye dönük sınanıp en düşük hatalı olan seçiliyor; mevsimsellik ürün grubu düzeyinde hesaplanıyor. Stok, yoldaki mal ve temin süresine göre koli bazlı sipariş önerisi çıkıyor.",
      "Sales movements are read from Netsis with read-only queries. For each product, ETS, Croston and moving-average methods are backtested and the lowest-error one is chosen; seasonality is estimated at product-group level. Case-level reorder suggestions follow from stock, in-transit goods and lead time."
    ],
    "cats": [
      "ai",
      "apps"
    ],
    "description": [
      "29 Harf AVM için Netsis verisinden ürün bazında 13 haftalık satış tahmini ve koli bazlı sipariş önerisi.",
      "Product-level 13-week sales forecasts and case-level reorder suggestions from Netsis data for 29 Harf AVM."
    ],
    "evidence": [
      "Şirkette kullanılan bir araç; yöneticiler sonuçları Windows panelinde pivot tablo, grafik ve senaryo simülatörüyle inceliyor. Tahminler gerçekleşen satışlara karşı WAPE ile ölçülebiliyor. Kod ve şirket verisi paylaşılmıyor.",
      "A tool used in the company; managers explore results in a Windows panel with pivot tables, charts and a scenario simulator. Forecasts can be scored against actual sales with WAPE. The code and company data are not shared."
    ],
    "id": "forecast",
    "label": [
      "İŞ VERİSİNDE TAHMİN",
      "FORECASTING ON BUSINESS DATA"
    ],
    "number": "06",
    "private": true,
    "problem": [
      "Satınalma ekibinin hangi üründen ne zaman, ne kadar sipariş vereceğine veriyle karar vermesi.",
      "Helping the purchasing team decide with data what to order, when and how much."
    ],
    "repo": "netsis-r-n-tahminleme",
    "tags": [
      "pandas",
      "ETS",
      "SQL Server"
    ],
    "title": "Satış tahmini & satınalma",
    "titleEn": "Sales forecasting & purchasing"
  },
  {
    "accent": "blue",
    "approach": [
      "Veri toplama, enflasyon karşılaştırmaları ve teknik göstergeler Streamlit arayüzünde birleştirildi.",
      "Data collection, inflation comparisons and technical indicators are brought together in a Streamlit interface."
    ],
    "cats": [
      "apps"
    ],
    "description": [
      "Piyasa verisini, enflasyon karşılaştırmalarını ve teknik göstergeleri bir araya getiren panel.",
      "A dashboard bringing together market data, inflation comparisons and technical indicators."
    ],
    "evidence": [
      "Uygulama kodu ve kurulum adımları repoda. Piyasa verilerinin, enflasyon karşılaştırmalarının ve teknik göstergelerin incelenmesine odaklanır.",
      "Application code and setup instructions are in the repository. It focuses on exploring market data, inflation comparisons and technical indicators."
    ],
    "id": "finapp",
    "label": [
      "VERİ & UYGULAMA",
      "DATA & APPLICATIONS"
    ],
    "number": "07",
    "problem": [
      "Farklı finansal veri kaynaklarını birlikte incelemek.",
      "Exploring different financial data sources together."
    ],
    "repo": "FinApp",
    "tags": [
      "Streamlit",
      "Python",
      "SQLite"
    ],
    "title": "FinApp"
  },
  {
    "accent": "orange",
    "approach": [
      "Car Evaluation verisi üzerinde yedi sınıflandırma algoritması; değerlendirme ve görselleştirme.",
      "Seven classification algorithms on Car Evaluation data, with evaluation and visualization."
    ],
    "cats": [
      "ai",
      "apps"
    ],
    "description": [
      "Araç kabul edilebilirliğini tahmin etmek için yedi sınıflandırma algoritmasının karşılaştırması.",
      "Comparing seven classification algorithms for car acceptability prediction."
    ],
    "evidence": [
      "Deney arşivinde Decision Tree için %98,55 test doğruluğu kayıtlı. Bu değer ilgili veri kümesi ve değerlendirme düzenine aittir.",
      "The experiment archive records 98.55% test accuracy for Decision Tree. This value applies to that dataset and evaluation setup."
    ],
    "id": "car",
    "label": [
      "UYGULAMALI MAKİNE ÖĞRENMESİ",
      "APPLIED MACHINE LEARNING"
    ],
    "number": "08",
    "problem": [
      "Bir sınıflandırma probleminde farklı modellerin sonuçlarını karşılaştırmak.",
      "Comparing different models on a classification problem."
    ],
    "repo": "car-evaluation-ml",
    "tags": [
      "scikit-learn",
      "Flask",
      "Plotly"
    ],
    "title": "Car Evaluation ML"
  },
  {
    "accent": "sky",
    "approach": [
      "Türkiye odaklı başlangıç noktaları, iniş akışı, telemetri, ayarlar ve arazi yüksekliği sorguları üzerinde çalışıldı.",
      "Work includes Turkey-focused spawn presets, a landing flow, telemetry, configuration and terrain-height queries."
    ],
    "cats": [
      "apps"
    ],
    "description": [
      "Uçuş, coğrafi veri ve telemetriyi buluşturan tarayıcı simülatörü uyarlaması.",
      "A browser simulator adaptation combining flight, geospatial data and telemetry."
    ],
    "evidence": [
      "Dimar Tarmizi'nin özgün Web Flight Simulator projesinin bağımsız uyarlamasıdır. Özgün simülatörün yazarlığı ve lisansı upstream projeye aittir.",
      "An independently maintained adaptation of Dimar Tarmizi's original Web Flight Simulator. Authorship of the original simulator and its license belong to the upstream project."
    ],
    "id": "flight",
    "label": [
      "TARAYICIDA 3D",
      "BROWSER-BASED 3D"
    ],
    "number": "09",
    "problem": [
      "Var olan bir uçuş deneyimini coğrafi veri ve oynanış iyileştirmeleriyle geliştirmek.",
      "Extending an existing flight experience with geospatial and gameplay improvements."
    ],
    "repo": "web-flight-simulator",
    "tags": [
      "Three.js",
      "CesiumJS",
      "Vite"
    ],
    "title": "Web Flight Simulator"
  },
  {
    "accent": "pink",
    "approach": [
      "Android odaklı uygulama ve FFmpeg ile medya işleme çalışmaları.",
      "Android-oriented application work and media processing with FFmpeg."
    ],
    "cats": [
      "apps"
    ],
    "description": [
      "Android odaklı, yerel video ve fotoğraf büyütme üzerine bir medya işleme projesi.",
      "An Android-focused media-processing project for local video and photo upscaling."
    ],
    "evidence": [
      "Android odaklı uygulama kaynakları ve yerel medya işleme çalışmaları repoda incelenebilir.",
      "Android-oriented application sources and local media-processing work can be explored in the repository."
    ],
    "id": "video",
    "label": [
      "MEDYA İŞLEME",
      "MEDIA PROCESSING"
    ],
    "number": "10",
    "problem": [
      "Video ve fotoğraflar üzerinde yerel medya işleme akışları oluşturmak.",
      "Creating local media-processing workflows for video and photos."
    ],
    "repo": "video-upscaler",
    "tags": [
      "Android",
      "FFmpeg",
      "Media"
    ],
    "title": "Video Upscaler"
  },
  {
    "accent": "sand",
    "approach": [
      "nanochat uyarlaması, CPU odaklı presetler ve küçük eğitim denemeleri.",
      "A nanochat adaptation, CPU-focused presets and small training experiments."
    ],
    "cats": [
      "ai"
    ],
    "description": [
      "Windows ve CPU ortamına odaklanan nanochat uyarlaması ve yerel eğitim denemeleri.",
      "A Windows CPU-focused nanochat adaptation and local training experiments."
    ],
    "evidence": [
      "Arşivdeki sonuçlar kaynak README'ye dayalı self-reported olarak etiketleniyor; ham loglarla ayrıca doğrulanmış benchmark sayılmıyor.",
      "Archived results are labeled self-reported from the source README, rather than independently verified benchmarks backed by raw logs."
    ],
    "id": "nanochat",
    "label": [
      "YEREL MODEL DENEYLERİ",
      "LOCAL MODEL EXPERIMENTS"
    ],
    "number": "11",
    "problem": [
      "Yerel model eğitimini Windows ve CPU ortamında incelemek.",
      "Exploring local model training in a Windows CPU environment."
    ],
    "repo": "nanochat-windows-cpu",
    "tags": [
      "Python",
      "PyTorch",
      "CPU"
    ],
    "title": "nanochat · Windows CPU"
  }
];
  const profileUrl = "https://github.com/cebrailbagatarhan";
  const root = document.documentElement;
  const languageButton = document.getElementById("language-toggle");
  const menuButton = document.getElementById("menu-toggle");
  const nav = document.getElementById("site-nav");
  const dialog = document.getElementById("project-dialog");
  const cards = [...document.querySelectorAll(".project-card")];
  const filters = [...document.querySelectorAll("[data-filter]")];
  const metricButtons = [...document.querySelectorAll("[data-metric]")];
  const projectCopyButton = document.getElementById("copy-project");
  let language = "tr";
  const readFilterFromUrl = () => {
    const requested = new URLSearchParams(window.location.search).get("category");
    return filters.some((button) => button.dataset.filter === requested) ? requested : "all";
  };
  let activeFilter = readFilterFromUrl();
  let metric = "ppl";
  let selectedProject = null;
  let menuOpen = false;

  try {
    if (localStorage.getItem("cebrail-portfolio-language") === "en") language = "en";
  } catch (_) { /* The page also works when browser storage is unavailable. */ }

  const pick = (pair) => pair[language === "tr" ? 0 : 1];
  const number = (value, digits = 2) => new Intl.NumberFormat(
    language === "tr" ? "tr-TR" : "en-US",
    { minimumFractionDigits: digits, maximumFractionDigits: digits }
  ).format(value);

  function setMenu(open, returnFocus = false) {
    menuOpen = open;
    nav.dataset.open = String(open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", pick(open
      ? ["Menüyü kapat", "Close menu"] : ["Menüyü aç", "Open menu"]));
    if (returnFocus) menuButton.focus();
  }

  function filterProjects() {
    let count = 0;
    cards.forEach((card) => {
      const visible = activeFilter === "all" || card.dataset.categories.split(" ").includes(activeFilter);
      card.hidden = !visible;
      if (visible) count += 1;
    });
    filters.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.filter === activeFilter)));
    document.querySelector(".project-grid").classList.toggle("is-filtered", activeFilter !== "all");
    document.getElementById("project-count").textContent = language === "tr"
      ? count + " proje gösteriliyor" : count + " projects shown";
  }

  function renderMetric() {
    const isPpl = metric === "ppl";
    const off = isPpl ? 272.563981 : 8584.66;
    const legacy = isPpl ? 342.901316 : 6607.76;
    const max = Math.max(off, legacy);
    document.getElementById("off-value").textContent = number(off);
    document.getElementById("legacy-value").textContent = number(legacy);
    document.getElementById("off-bar").style.width = (off / max * 100).toFixed(4) + "%";
    document.getElementById("legacy-bar").style.width = (legacy / max * 100).toFixed(4) + "%";
    document.getElementById("metric-heading").textContent = pick(isPpl
      ? ["Test perplexity · düşük daha iyi", "Test perplexity · lower is better"]
      : ["Token/s · yüksek daha iyi", "Tokens/s · higher is better"]);
    const difference = (isPpl ? legacy - off : off - legacy) / legacy * 100;
    document.getElementById("metric-difference").textContent = language === "tr"
      ? "%" + number(difference, 1) : number(difference, 1) + "%";
    document.getElementById("metric-explanation").textContent = pick(isPpl
      ? ["daha düşük test perplexity", "lower test perplexity"]
      : ["daha yüksek token/s", "higher tokens per second"]);
    metricButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.metric === metric)));
  }

  function renderProject() {
    if (!selectedProject) return;
    const p = selectedProject;
    document.getElementById("dialog-label").textContent = p.number + " / " + pick(p.label);
    document.getElementById("dialog-title").textContent = language === "en" && p.titleEn ? p.titleEn : p.title;
    for (const key of ["description", "problem", "approach", "evidence"]) {
      document.getElementById("dialog-" + key).textContent = pick(p[key]);
    }
    const repoLink = document.getElementById("dialog-repo");
    repoLink.hidden = Boolean(p.private);
    projectCopyButton.hidden = Boolean(p.private);
    repoLink.href = profileUrl + "/" + p.repo;
  }

  function applyLanguage() {
    root.lang = language;
    document.querySelectorAll("[data-tr][data-en]").forEach((node) => {
      node.textContent = node.dataset[language];
    });
    document.querySelectorAll("[data-aria-tr][data-aria-en]").forEach((node) => {
      node.setAttribute("aria-label", node.getAttribute("data-aria-" + language));
    });
    languageButton.textContent = language === "tr" ? "EN" : "TR";
    languageButton.lang = language === "tr" ? "en" : "tr";
    languageButton.setAttribute("aria-label", language === "tr" ? "Switch to English" : "Türkçeye geç");
    document.title = pick([
      "Cebrail Bağatarhan — AI, Türkçe NLP & Yazılım",
      "Cebrail Bağatarhan — AI, Turkish NLP & Software"
    ]);
    document.querySelector('meta[name="description"]').content = pick([
      "Cebrail Bağatarhan'ın kişisel portföyü. Yapay zekâ deneyleri, Türkçe NLP araçları ve açık kaynak yazılım projeleri.",
      "Cebrail Bağatarhan's portfolio. AI experiments, Turkish NLP tools and open-source software projects."
    ]);
    document.getElementById("copy-status").textContent = "";
    setMenu(menuOpen);
    filterProjects();
    renderMetric();
    renderProject();
  }

  languageButton.addEventListener("click", () => {
    language = language === "tr" ? "en" : "tr";
    try { localStorage.setItem("cebrail-portfolio-language", language); } catch (_) {}
    applyLanguage();
  });
  menuButton.addEventListener("click", () => setMenu(!menuOpen));
  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuOpen) setMenu(false, true);
  });
  const desktop = window.matchMedia("(min-width: 821px)");
  desktop.addEventListener("change", (event) => { if (event.matches) setMenu(false); });

  filters.forEach((button) => button.addEventListener("click", () => {
    if (activeFilter === button.dataset.filter) return;
    activeFilter = button.dataset.filter;
    const url = new URL(window.location.href);
    if (activeFilter === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", activeFilter);
    window.history.pushState(null, "", url);
    filterProjects();
  }));
  window.addEventListener("popstate", () => {
    activeFilter = readFilterFromUrl();
    filterProjects();
  });
  metricButtons.forEach((button) => button.addEventListener("click", () => {
    metric = button.dataset.metric;
    renderMetric();
  }));

  if (typeof dialog.showModal === "function") {
    document.querySelectorAll("[data-detail]").forEach((button) => {
      button.hidden = false;
      button.setAttribute("aria-haspopup", "dialog");
      button.setAttribute("aria-controls", "project-dialog");
      button.addEventListener("click", () => {
        selectedProject = projects.find((p) => p.id === button.dataset.detail);
        if (!selectedProject) return;
        renderProject();
        document.getElementById("project-copy-status").textContent = "";
        dialog.showModal();
        document.body.classList.add("modal-open");
      });
    });
    dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => {
      document.body.classList.remove("modal-open");
      selectedProject = null;
    });
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
  }

  const copyButton = document.getElementById("copy-profile");
  copyButton.addEventListener("click", async () => {
    copyButton.disabled = true;
    try {
      await navigator.clipboard.writeText(profileUrl);
      document.getElementById("copy-status").textContent = pick(["Profil bağlantısı kopyalandı.", "Profile link copied."]);
    } catch (_) {
      document.getElementById("copy-status").textContent = pick([
        "Kopyalanamadı. Profil adresi: ", "Could not copy. Profile URL: "
      ]) + profileUrl;
    } finally { copyButton.disabled = false; }
  });

  projectCopyButton.addEventListener("click", async () => {
    if (!selectedProject || selectedProject.private) return;
    const url = profileUrl + "/" + selectedProject.repo;
    projectCopyButton.disabled = true;
    try {
      await navigator.clipboard.writeText(url);
      document.getElementById("project-copy-status").textContent = pick([
        "Proje bağlantısı kopyalandı.", "Project link copied."
      ]);
    } catch (_) {
      document.getElementById("project-copy-status").textContent = pick([
        "Kopyalanamadı. Proje adresi: ", "Could not copy. Project URL: "
      ]) + url;
    } finally { projectCopyButton.disabled = false; }
  });

  /* ---- Visual enhancements (all optional; the page works without them) ---- */
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Active navigation link while scrolling.
  if ("IntersectionObserver" in window) {
    const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
    const tracked = navLinks
      .map((link) => ({ link, section: document.getElementById(link.getAttribute("href").slice(1)) }))
      .filter((item) => item.section);
    const visible = new Set();
    const setActive = () => {
      const current = tracked.filter((item) => visible.has(item.section)).pop();
      navLinks.forEach((link) => {
        if (current && link === current.link) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    };
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visible.add(entry.target); else visible.delete(entry.target);
      });
      setActive();
    }, { rootMargin: "-30% 0px -60% 0px" });
    tracked.forEach((item) => navObserver.observe(item.section));

    // Back-to-top button appears once the hero has scrolled out of view.
    const toTop = document.querySelector(".to-top");
    const hero = document.getElementById("top");
    if (toTop && hero) {
      new IntersectionObserver((entries) => {
        toTop.classList.toggle("is-visible", !entries[0].isIntersecting);
      }, { threshold: 0 }).observe(hero);
    }
  }

  // Project cards: mouse-follow spotlight and a very subtle tilt (fine pointers only).
  if (finePointer.matches) {
    const maxTilt = 4;
    cards.forEach((card) => {
      let frame = 0;
      let point = null;
      const paint = () => {
        frame = 0;
        if (!point) return;
        const box = card.getBoundingClientRect();
        const x = point.x - box.left;
        const y = point.y - box.top;
        card.style.setProperty("--mx", x.toFixed(1) + "px");
        card.style.setProperty("--my", y.toFixed(1) + "px");
        if (!reducedMotion.matches && box.width && box.height) {
          card.style.setProperty("--ry", ((x / box.width - 0.5) * 2 * maxTilt).toFixed(2) + "deg");
          card.style.setProperty("--rx", ((0.5 - y / box.height) * 2 * maxTilt).toFixed(2) + "deg");
        }
      };
      card.addEventListener("pointermove", (event) => {
        if (event.pointerType && event.pointerType !== "mouse") return;
        point = { x: event.clientX, y: event.clientY };
        if (!frame) frame = requestAnimationFrame(paint);
      });
      card.addEventListener("pointerleave", () => {
        point = null;
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }

  // Tech strip marquee: duplicates are aria-hidden clones; static for reduced motion.
  const strip = document.querySelector(".discipline-strip");
  const track = strip && strip.querySelector(".discipline-inner");
  if (track) {
    const originals = [...track.children];
    const makeGroup = () => {
      const group = document.createElement("div");
      group.className = "marquee-group";
      return group;
    };
    const separator = () => {
      const mark = document.createElement("i");
      mark.textContent = "✳";
      mark.setAttribute("aria-hidden", "true");
      return mark;
    };
    let marqueeTimer = 0;
    const buildMarquee = () => {
      track.querySelectorAll(".marquee-group[aria-hidden]").forEach((node) => node.remove());
      let first = track.querySelector(".marquee-group");
      if (!first) {
        first = makeGroup();
        originals.forEach((node) => first.appendChild(node));
        first.appendChild(separator());
        track.appendChild(first);
      }
      strip.classList.add("is-marquee");
      const width = first.getBoundingClientRect().width;
      if (!width) return;
      const copies = Math.ceil(window.innerWidth / width) + 1;
      for (let i = 0; i < copies; i += 1) {
        const clone = first.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        track.appendChild(clone);
      }
      track.style.setProperty("--marquee-shift", width + "px");
      track.style.setProperty("--marquee-duration", Math.max(12, width / 45).toFixed(1) + "s");
    };
    const teardownMarquee = () => {
      track.querySelectorAll(".marquee-group[aria-hidden]").forEach((node) => node.remove());
      const first = track.querySelector(".marquee-group");
      if (first) {
        first.querySelector(":scope > i:last-child").remove();
        originals.forEach((node) => track.appendChild(node));
        first.remove();
      }
      strip.classList.remove("is-marquee");
    };
    const syncMarquee = () => { if (reducedMotion.matches) teardownMarquee(); else buildMarquee(); };
    syncMarquee();
    reducedMotion.addEventListener("change", syncMarquee);
    window.addEventListener("resize", () => {
      clearTimeout(marqueeTimer);
      marqueeTimer = setTimeout(() => { if (!reducedMotion.matches) buildMarquee(); }, 200);
    });
  }

  applyLanguage();
  document.getElementById("year").textContent = String(new Date().getFullYear());
  root.classList.add("enhanced");
  languageButton.hidden = false;
  menuButton.hidden = false;
  copyButton.hidden = false;
  projectCopyButton.hidden = false;
  document.querySelector(".project-toolbar").hidden = false;
  document.querySelector(".metric-controls").hidden = false;
})();
