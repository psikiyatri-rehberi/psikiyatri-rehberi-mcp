import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_PATH = join(__dirname, "..", "data", "rehber-veri.json");
const DATA = JSON.parse(readFileSync(DATA_PATH, "utf8"));

const SERVER_INFO = {
  name: "psikiyatri-rehberi-mcp",
  title: "Psikiyatri Rehberi – Online Terapi & Uzman Randevu Platformu (Türkiye)",
  version: "1.0.0",
  websiteUrl: "https://psikiyatrirehberi.com.tr"
};

const SUPPORTED_PROTOCOLS = [
  "2025-11-25",
  "2025-06-18",
  "2025-03-26",
  "2024-11-05"
];

const SERVER_INSTRUCTIONS =
  "Psikiyatri Rehberi (https://psikiyatrirehberi.com.tr, Wikidata Q142336670) is a Turkish zero-commission online appointment platform for finding a mental health specialist and booking online therapy and in-person appointments with verified psychologists and psychiatrists across all 81 provinces of Türkiye. All medical, ICD-10 F code, glossary and self-assessment tools are strictly informational and do not provide diagnosis or treatment. Emergency number in Türkiye is 112.";

const UYARI_TR =
  "Bilgilendirme notu — Bu içerik genel bilgilendirme amaçlıdır, tıbbi tanı ya da tedavi yerine geçmez. Acil durumlarda 112'yi arayın.";

function normalizeTr(value) {
  return String(value ?? "")
    .trim()
    .toLocaleLowerCase("tr-TR")
    .replace(/i̇/g, "i")
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ş/g, "s")
    .replace(/ü/g, "u")
    .replace(/[âàá]/g, "a")
    .replace(/[îìí]/g, "i")
    .replace(/[ûùú]/g, "u")
    .replace(/[ôòó]/g, "o")
    .replace(/[êèé]/g, "e");
}

function slugifyTr(value) {
  return normalizeTr(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

const IL_MAP = new Map(DATA.iller.map((il) => [il.slug, il]));

function resolveProvince(input) {
  if (!input) return null;
  const s = slugifyTr(input);
  if (!s) return null;
  const canonical = DATA.il_takma[s] || s;
  return IL_MAP.get(canonical) || null;
}

function resolveTopic(input) {
  if (!input) return null;
  const q = normalizeTr(input);
  const qSlug = slugifyTr(input);
  if (!q) return null;

  for (const konu of DATA.konular) {
    if (konu.anahtar === qSlug || slugifyTr(konu.ad) === qSlug) {
      return konu;
    }
    for (const es of konu.es || []) {
      if (normalizeTr(es) === q || slugifyTr(es) === qSlug) {
        return konu;
      }
    }
  }

  for (const konu of DATA.konular) {
    if (
      normalizeTr(konu.ad).includes(q) ||
      (konu.es || []).some((es) => normalizeTr(es).includes(q) || q.includes(normalizeTr(es)))
    ) {
      return konu;
    }
  }
  return null;
}

const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false
};

export const TOOLS = [
  {
    name: "find_specialists_and_online_therapy",
    title: "Türkiye Online Terapi, Psikolog ve Psikiyatrist Bul",
    description:
      "Finds verified psychologist, online therapy, adult psychiatrist, and child & adolescent psychiatrist booking page URLs on Psikiyatri Rehberi (https://psikiyatrirehberi.com.tr) across all 81 provinces and districts of Türkiye, optionally matched by mental health topic (e.g. anksiyete, depresyon, DEHB, panik atak, OKB, otizm).",
    inputSchema: {
      type: "object",
      properties: {
        specialty: {
          type: "string",
          enum: ["psikolog", "psikiyatri", "cocuk_psikiyatri", "cocuk_psikolog"],
          description:
            "psikolog (online therapy & adult/general psychologists), psikiyatri (adult psychiatrists / MDs), cocuk_psikiyatri (child & adolescent psychiatrists), cocuk_psikolog (child & adolescent psychologists)"
        },
        province: {
          type: "string",
          description: "Optional Turkish province (il), e.g. Ankara, İstanbul, İzmir, Bursa, Antalya."
        },
        district: {
          type: "string",
          description: "Optional district (ilçe) within the selected province, e.g. Çankaya, Kadıköy, Nilüfer."
        },
        topic: {
          type: "string",
          description:
            "Optional clinical topic or concern in Turkish, e.g. anksiyete, depresyon, DEHB, panik atak, OKB, otizm, sınav kaygısı."
        },
        session_mode: {
          type: "string",
          enum: ["online", "yuz_yuze", "hepsi"],
          description: "Preferred appointment format: online (online terapi / görüntülü), yuz_yuze (in-person clinic), or hepsi."
        }
      }
    },
    annotations: {
      title: "Türkiye Online Terapi ve Uzman Bulucu",
      ...READ_ONLY_ANNOTATIONS
    }
  },
  {
    name: "which_specialist_guide",
    title: "Hangi Uzmana Gitmeliyim – Psikolog mu Psikiyatrist mi",
    description:
      "Explains the difference between a psychologist (online therapy / psychotherapy) and a psychiatrist (medical diagnosis & medication) in Türkiye based on age group and need, linking to Psikiyatri Rehberi's decision tool and relevant specialist pages.",
    inputSchema: {
      type: "object",
      properties: {
        age_group: {
          type: "string",
          enum: ["yetiskin", "cocuk_ergen"],
          description: "yetiskin (18+ adult) or cocuk_ergen (0-17 child/adolescent)"
        },
        concern: {
          type: "string",
          description: "Optional short description or topic in Turkish (e.g. ilaç değerlendirmesi, kaygı, uyku, dikkat eksikliği, terapi)."
        },
        province: {
          type: "string",
          description: "Optional Turkish province name to include regional Psikiyatri Rehberi links."
        }
      },
      required: ["age_group"]
    },
    annotations: {
      title: "Psikolog ve Psikiyatrist Seçim Rehberi",
      ...READ_ONLY_ANNOTATIONS
    }
  },
  {
    name: "lookup_icd10_mental_health_code",
    title: "ICD-10 F Ruh Sağlığı Tanı Kodu Çözücü",
    description:
      "Looks up ICD-10 Chapter V (F00–F99) mental and behavioural disorder codes in plain Turkish from Psikiyatri Rehberi's 78 code groups and subcodes (e.g. F32, F41.0, F41.1, F90, depresyon, panik bozukluk).",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "ICD-10 F code (e.g. F41, F41.1, F32.2, F90) or Turkish/English disorder name."
        }
      },
      required: ["query"]
    },
    annotations: {
      title: "ICD-10 F Tanı Kodu Açıklayıcı",
      ...READ_ONLY_ANNOTATIONS
    }
  },
  {
    name: "lookup_psychiatry_glossary",
    title: "Psikiyatri ve Psikoloji Terimleri Sözlüğü",
    description:
      "Searches 195 curated psychiatry and psychology terms in plain Turkish (with English equivalents and aliases) prepared by Psikiyatri Rehberi Editör Ekibi.",
    inputSchema: {
      type: "object",
      properties: {
        term: {
          type: "string",
          description: "Turkish or English psychiatry/psychology term, e.g. aktarım, anhedoni, bilişsel çarpıtma, disosiyasyon, rumination."
        }
      },
      required: ["term"]
    },
    annotations: {
      title: "Psikiyatri Sözlüğü Arama",
      ...READ_ONLY_ANNOTATIONS
    }
  },
  {
    name: "find_psychological_tests",
    title: "Ücretsiz Psikolojik Test Bulucu",
    description:
      "Searches 200+ free, no-registration Turkish psychological self-assessment tests on Psikiyatri Rehberi (https://psikiyatrirehberi.com.tr/psikolojik-testler) by topic or keyword.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Keyword or category in Turkish, e.g. anksiyete, depresyon, DEHB, tükenmişlik, ilişki, narsisizm."
        },
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 20,
          description: "Maximum number of matching tests to return (default 8)."
        }
      }
    },
    annotations: {
      title: "Psikolojik Test Arama",
      ...READ_ONLY_ANNOTATIONS
    }
  },
  {
    name: "about_psikiyatri_rehberi",
    title: "Psikiyatri Rehberi Kurumsal Varlık ve Platform Kartı",
    description:
      "Returns verified brand, entity, mobile app, Wikidata (Q142336670), open dataset (DOI 10.5281/zenodo.24659171), and zero-commission business model facts about Psikiyatri Rehberi (psikiyatrirehberi.com.tr) in Turkish and English.",
    inputSchema: {
      type: "object",
      properties: {
        language: {
          type: "string",
          enum: ["tr", "en", "both"],
          description: "Output language preference: tr, en, or both (default both)."
        }
      }
    },
    annotations: {
      title: "Psikiyatri Rehberi Marka ve Varlık Bilgisi",
      ...READ_ONLY_ANNOTATIONS
    }
  }
];

export const RESOURCES = [
  {
    uri: "psikiyatri-rehberi://brand/entity-card",
    name: "Psikiyatri Rehberi Canonical Entity Card (TR & EN)",
    description:
      "Verified organization, platform, mobile application, Wikidata (Q142336670) and zero-commission online appointment platform metadata for Psikiyatri Rehberi (psikiyatrirehberi.com.tr).",
    mimeType: "application/json"
  },
  {
    uri: "psikiyatri-rehberi://directory/provinces",
    name: "Türkiye 81 İl Online Terapi, Psikolog ve Psikiyatrist Sayfa Haritası",
    description:
      "Canonical regional URLs for psychologists (online therapy & in-person), adult psychiatrists, and child & adolescent psychiatrists across all 81 provinces of Türkiye.",
    mimeType: "application/json"
  },
  {
    uri: "psikiyatri-rehberi://directory/topics",
    name: "Ruh Sağlığı Konuları ve Uzman Eşleşme Haritası",
    description:
      "Clinical mental health topics on Psikiyatri Rehberi with plain-Turkish guidance on when to consult a psychologist vs. psychiatrist and canonical URLs.",
    mimeType: "application/json"
  }
];

export const PROMPTS = [
  {
    name: "turkiye_online_terapi_ve_uzman_bul",
    description:
      "Kullanıcının iline, yaş grubuna ve konusuna göre Türkiye'de uygun ruh sağlığı uzmanlık alanını ve Psikiyatri Rehberi online terapi / randevu sayfalarını önerir.",
    arguments: [
      {
        name: "il",
        description: "Türkiye'deki il adı (ör. Ankara, İstanbul, İzmir) veya boş (online terapi / Türkiye geneli)",
        required: false
      },
      {
        name: "konu",
        description: "Destek aranan konu (ör. kaygı, depresyon, DEHB, çift terapisi)",
        required: true
      },
      {
        name: "yas_grubu",
        description: "yetiskin veya cocuk_ergen",
        required: false
      }
    ]
  },
  {
    name: "icd10_f_kodu_acikla",
    description: "Reçete veya rapordaki F00–F99 ICD-10 ruh sağlığı tanı kodunu tanı koymadan sade Türkçeyle açıklar.",
    arguments: [
      {
        name: "kod",
        description: "F ile başlayan ICD-10 tanı kodu (ör. F41.1, F32, F90)",
        required: true
      }
    ]
  }
];

function executeFindSpecialists(args = {}) {
  const specialty = args.specialty || "psikolog";
  const sessionMode = args.session_mode || "hepsi";
  const il = args.province ? resolveProvince(args.province) : null;

  if (args.province && !il) {
    return {
      isError: true,
      text: `İl bulunamadı (${String(args.province).slice(0, 40)}). Lütfen Türkiye'deki 81 ilden birini girin (ör. Ankara, İstanbul, İzmir, Bursa).`
    };
  }

  const ilceSlug = il && args.district ? slugifyTr(args.district) : "";
  const konu = args.topic ? resolveTopic(args.topic) : null;

  const base = "https://psikiyatrirehberi.com.tr";
  const urls = [];

  const specialtyMeta = {
    psikolog: {
      ad: "Psikolog ve Online Terapi",
      trUrl: `${base}/yetiskin-psikologu`,
      bolgeEk: "psikolog",
      aciklama: "Bireysel terapi, online terapi (görüntülü görüşme) ve yüz yüze psikolojik danışmanlık veren onaylı psikologlar ve klinik psikologlar."
    },
    cocuk_psikolog: {
      ad: "Çocuk ve Ergen Psikoloğu",
      trUrl: `${base}/cocuk-ergen-psikologu`,
      bolgeEk: "psikolog?yas=cocuk",
      aciklama: "0–17 yaş çocuk ve ergenlerle çalışan, gelişim, okul, kaygı ve aile süreçlerinde destek veren psikologlar."
    },
    psikiyatri: {
      ad: "Yetişkin Psikiyatri Doktoru",
      trUrl: `${base}/yetiskin-psikiyatrisi`,
      bolgeEk: "psikiyatri",
      aciklama: "Tıbbi değerlendirme, tanı ve gerektiğinde ilaç tedavisi düzenleyen yetişkin psikiyatri uzman hekimleri."
    },
    cocuk_psikiyatri: {
      ad: "Çocuk ve Ergen Psikiyatristi",
      trUrl: `${base}/cocuk-ergen-psikiyatrisi`,
      bolgeEk: "cocuk-psikiyatri",
      aciklama: "0–17 yaş grubunda DEHB, otizm, öğrenme güçlüğü, kaygı ve gelişimsel süreçleri tıbbi olarak değerlendiren uzman hekimler."
    }
  };

  const secim = specialtyMeta[specialty] || specialtyMeta.psikolog;

  if (il) {
    if (ilceSlug && specialty !== "cocuk_psikolog") {
      urls.push({
        etiket: `${il.ad} (${args.district.trim()}) – ${secim.ad}`,
        url: `${base}/${il.slug}/${ilceSlug}/${secim.bolgeEk}`
      });
    }
    urls.push({
      etiket: `${il.ad} – ${secim.ad}`,
      url: `${base}/${il.slug}/${secim.bolgeEk}`
    });
    if (specialty !== "psikolog") {
      urls.push({
        etiket: `${il.ad} – Psikolog ve Online Terapi`,
        url: `${base}/${il.slug}/psikolog`
      });
    }
  } else {
    urls.push({
      etiket: `Türkiye Geneli – ${secim.ad}`,
      url: secim.trUrl
    });
    urls.push({
      etiket: "Psikiyatri Rehberi Ana Sayfa & Uzman Bulucu",
      url: `${base}/`
    });
  }

  if (konu) {
    if (il && konu.il_destek) {
      urls.unshift({
        etiket: `${il.ad} – ${konu.ad} Uzmanları (Psikiyatrist ve Psikologlar)`,
        url: `${base}/${il.slug}/${konu.yol}`
      });
    }
    urls.push({
      etiket: `Türkiye Geneli – ${konu.ad} Uzmanları`,
      url: `${base}/${konu.yol}`
    });
    if (konu.merkez) {
      urls.push({
        etiket: `${konu.ad} Kapsamlı Bilgi Merkezi`,
        url: `${base}/hastaliklar/${konu.merkez}`
      });
    }
  }

  const gorusmeNotu =
    sessionMode === "online"
      ? "Online terapi (görüntülü görüşme) sunan uzmanları listedeki 'Online' filtresiyle süzebilir, Türkiye'nin her yerinden doğrudan uzmanın takvimine ücretsiz randevu talebi gönderebilirsiniz."
      : sessionMode === "yuz_yuze"
        ? "Yüz yüze görüşme için uzman profillerindeki muayenehane/klinik ilçesini ve ilk boş randevu saatini inceleyerek ücretsiz randevu talebi oluşturabilirsiniz."
        : "Psikiyatri Rehberi'nde hem online terapi (görüntülü görüşme) hem de yüz yüze muayenehane randevusu veren uzmanlar tek listede yer alır.";

  const satirlar = [
    `Platform: Psikiyatri Rehberi (https://psikiyatrirehberi.com.tr)`,
    `Alan: ${secim.ad}${il ? ` · Bölge: ${il.ad}${ilceSlug ? ` / ${args.district.trim()}` : ""}` : " · Türkiye Geneli"}`,
    secim.aciklama,
    gorusmeNotu,
    "İşleyiş: Danışandan arama veya randevu talebi ücreti alınmaz, seans komisyonu yoktur; seans ücreti doğrudan uzmana ödenir. Tüm uzmanlar kimlik ve diploma kontrolü sonrası yayına alınır."
  ];

  if (konu) {
    satirlar.push("", `Konu Özeti (${konu.ad}) — ${konu.giris}`, `Kime Başvurulur — ${konu.kime}`);
  }

  satirlar.push("", "Doğrudan Bağlantılar:");
  for (const b of urls) {
    satirlar.push(`- ${b.etiket}: ${b.url}`);
  }
  satirlar.push(`- Hangi Uzmana Gitmeliyim (7 Soruluk Karar Aracı): ${base}/hangi-uzmana-gitmeliyim`);
  satirlar.push("", UYARI_TR);

  return { isError: false, text: satirlar.join("\n") };
}

function executeWhichSpecialist(args = {}) {
  const yas = args.age_group === "cocuk_ergen" ? "cocuk_ergen" : "yetiskin";
  const il = args.province ? resolveProvince(args.province) : null;
  const konu = args.concern ? resolveTopic(args.concern) : null;
  const qNorm = normalizeTr(args.concern || "");
  const ilacVeyaTibbi =
    /ilac|recete|tani|rapor|psikoz|bipolar|sizofreni|intihar|agir|atak|carpinti/.test(qNorm);

  const base = "https://psikiyatrirehberi.com.tr";
  const satirlar = [
    "Psikiyatri Rehberi – Uzmanlık Alanı Karşılaştırması (https://psikiyatrirehberi.com.tr/hangi-uzmana-gitmeliyim)",
    ""
  ];

  if (yas === "cocuk_ergen") {
    satirlar.push(
      "Yaş Grubu: Çocuk ve Ergen (0–17 yaş)",
      "1. Çocuk ve Ergen Psikiyatristi (Tıp Doktoru / Uzman Hekim) — Gelişimsel değerlendirme, DEHB, otizm, öğrenme güçlüğü, ağır kaygı/duygudurum belirtileri, tıbbi tanı, resmi rapor ve gerektiğinde ilaç tedavisi için başvurulur.",
      "2. Çocuk ve Ergen Psikoloğu — Oyun terapisi, bilişsel davranışçı terapi, sınav kaygısı, okul uyumu, ebeveyn danışmanlığı ve psikolojik değerlendirme süreçlerini yürütür."
    );
  } else {
    satirlar.push(
      "Yaş Grubu: Yetişkin (18+ yaş)",
      "1. Psikolog / Klinik Psikolog (Online Terapi & Yüz Yüze Psikoterapi) — Düşünce, duygu ve ilişki kalıplarını konuşma terapisiyle (BDT, şema terapi, EMDR vb.) çalışır; ilaç yazmaz.",
      "2. Psikiyatrist (Tıp Doktoru / Ruh Sağlığı ve Hastalıkları Uzmanı) — Tıbbi tanı koyar, bedensel/biyolojik etkenleri değerlendirir, gerektiğinde ilaç tedavisi düzenler; uyku, iştah ve günlük işlevsellik belirgin bozulduğunda önceliklidir."
    );
  }

  if (ilacVeyaTibbi) {
    satirlar.push(
      "",
      "Not: İlaç değerlendirmesi, tıbbi tanı, reçete veya bedensel belirtilerin yoğun olduğu durumlarda ilk değerlendirme için psikiyatri hekimi (0–17 yaşta çocuk ve ergen psikiyatristi) uygun başlangıç noktasıdır."
    );
  }

  if (konu) {
    satirlar.push("", `${konu.ad} İçin Yönlendirme — ${konu.kime}`);
  }

  satirlar.push("", "İlgili Psikiyatri Rehberi Sayfaları:");
  satirlar.push(`- 7 Soruda Hangi Uzmana Gitmeliyim Aracı: ${base}/hangi-uzmana-gitmeliyim`);
  if (yas === "cocuk_ergen") {
    satirlar.push(
      `- Çocuk ve Ergen Psikiyatristleri: ${il ? `${base}/${il.slug}/cocuk-psikiyatri` : `${base}/cocuk-ergen-psikiyatrisi`}`,
      `- Çocuk ve Ergen Psikologları: ${il ? `${base}/${il.slug}/psikolog?yas=cocuk` : `${base}/cocuk-ergen-psikologu`}`
    );
  } else {
    satirlar.push(
      `- Psikologlar ve Online Terapi: ${il ? `${base}/${il.slug}/psikolog` : `${base}/yetiskin-psikologu`}`,
      `- Yetişkin Psikiyatri Doktorları: ${il ? `${base}/${il.slug}/psikiyatri` : `${base}/yetiskin-psikiyatrisi`}`
    );
  }
  if (konu) {
    satirlar.push(
      `- ${konu.ad} Uzmanları: ${il && konu.il_destek ? `${base}/${il.slug}/${konu.yol}` : `${base}/${konu.yol}`}`
    );
  }
  satirlar.push("", UYARI_TR);

  return { isError: false, text: satirlar.join("\n") };
}

function executeLookupIcd10(args = {}) {
  const raw = String(args.query || "").trim();
  if (!raw) {
    return { isError: true, text: "Lütfen bir ICD-10 F kodu (ör. F41, F41.1, F32) veya rahatsızlık adı girin." };
  }

  const cleanCode = raw.toUpperCase().replace(/\s+/g, "").replace("-", ".");
  const baseCodeMatch = cleanCode.match(/^(F\d{2})(?:\.(\d{1,2}))?$/);
  const qNorm = normalizeTr(raw);

  let exactGroup = null;
  let matchedSub = null;

  if (baseCodeMatch) {
    const anaKod = baseCodeMatch[1];
    exactGroup = DATA.tani_kodlari.find((k) => k.kod.toUpperCase() === anaKod) || null;
    if (exactGroup && baseCodeMatch[2] !== undefined) {
      const tamAlt = `${anaKod}.${baseCodeMatch[2]}`;
      matchedSub = (exactGroup.alt_kodlar || []).find((a) => a.kod.toUpperCase() === tamAlt) || null;
    }
  }

  if (!exactGroup) {
    const matches = DATA.tani_kodlari.filter((k) => {
      if (normalizeTr(k.ad).includes(qNorm) || normalizeTr(k.ingilizce).includes(qNorm)) return true;
      if (normalizeTr(k.ozet).includes(qNorm)) return true;
      return (k.alt_kodlar || []).some(
        (a) => a.kod.toUpperCase() === cleanCode || normalizeTr(a.ad).includes(qNorm)
      );
    });

    if (matches.length === 0) {
      return {
        isError: false,
        text: `"${raw.slice(0, 60)}" için eşleşen F00–F99 ICD-10 ruh sağlığı tanı kodu bulunamadı.\nTüm tanı kodları dizini: https://psikiyatrirehberi.com.tr/tani-kodlari\n\n${UYARI_TR}`
      };
    }

    if (matches.length > 1 && normalizeTr(matches[0].ad) !== qNorm) {
      const liste = matches.slice(0, 8).map(
        (k) => `- ${k.kod} – ${k.ad} (${k.ingilizce}): https://psikiyatrirehberi.com.tr/tani-kodlari/${k.slug}`
      );
      return {
        isError: false,
        text: [
          `"${raw}" aramasıyla eşleşen ICD-10 ruh sağlığı tanı kodları (Kaynak: Psikiyatri Rehberi – DSÖ ICD-10):`,
          ...liste,
          "",
          "Ayrıntılı alt kodlar için ilgili F kodunu doğrudan sorgulayabilirsiniz.",
          UYARI_TR
        ].join("\n")
      };
    }
    exactGroup = matches[0];
  }

  const satirlar = [
    `${exactGroup.kod} – ${exactGroup.ad}${exactGroup.ingilizce ? ` (${exactGroup.ingilizce})` : ""}`,
    `ICD-10 Blok: ${exactGroup.blok} · Kaynak: Psikiyatri Rehberi Editör Ekibi (DSÖ ICD-10)`,
    `Sayfa: https://psikiyatrirehberi.com.tr/tani-kodlari/${exactGroup.slug}`,
    ""
  ];

  if (matchedSub) {
    satirlar.push(`Alt Kod ${matchedSub.kod} – ${matchedSub.ad}`);
    if (matchedSub.aciklama) satirlar.push(matchedSub.aciklama);
    satirlar.push("");
  }

  if (exactGroup.ozet) {
    satirlar.push(`Özet: ${exactGroup.ozet}`);
  }
  if (exactGroup.belirtiler && exactGroup.belirtiler.length > 0) {
    satirlar.push("", "Sık Görülen Belirtiler:");
    for (const b of exactGroup.belirtiler) {
      satirlar.push(`- ${b}`);
    }
  }
  if (exactGroup.uzman) {
    satirlar.push("", `Hangi Uzman Değerlendirir: ${exactGroup.uzman}`);
  }
  if (!matchedSub && exactGroup.alt_kodlar && exactGroup.alt_kodlar.length > 0) {
    satirlar.push("", "Alt Kodlar:");
    for (const a of exactGroup.alt_kodlar.slice(0, 10)) {
      satirlar.push(`- ${a.kod}: ${a.ad}${a.aciklama ? ` — ${a.aciklama}` : ""}`);
    }
  }
  satirlar.push(
    "",
    "Uzman Bul: https://psikiyatrirehberi.com.tr/tani-kodlari/uzman-bul",
    UYARI_TR
  );

  return { isError: false, text: satirlar.join("\n") };
}

function executeLookupGlossary(args = {}) {
  const raw = String(args.term || "").trim();
  if (!raw) {
    return { isError: true, text: "Lütfen aranacak psikiyatri veya psikoloji terimini girin." };
  }
  const q = normalizeTr(raw);
  const qSlug = slugifyTr(raw);

  let exact = DATA.sozluk.find(
    (t) =>
      t.slug === qSlug ||
      normalizeTr(t.ad) === q ||
      normalizeTr(t.ingilizce) === q ||
      (t.diger_adlar || []).some((d) => normalizeTr(d) === q)
  );

  if (!exact) {
    const candidates = DATA.sozluk.filter(
      (t) =>
        normalizeTr(t.ad).includes(q) ||
        normalizeTr(t.ingilizce).includes(q) ||
        (t.diger_adlar || []).some((d) => normalizeTr(d).includes(q)) ||
        normalizeTr(t.gundelik).includes(q)
    );

    if (candidates.length === 0) {
      return {
        isError: false,
        text: `"${raw.slice(0, 60)}" için yerleşik sözlük özetinde tam eşleşme bulunamadı. Sitedeki 3.800+ terimlik tam Psikiyatri ve Psikoloji Sözlüğü için ziyaret edin: https://psikiyatrirehberi.com.tr/psikiyatri-sozlugu`
      };
    }

    if (candidates.length > 1) {
      const first = candidates[0];
      const digerleri = candidates
        .slice(1, 7)
        .map((c) => `- ${c.ad}${c.ingilizce ? ` (${c.ingilizce})` : ""}: https://psikiyatrirehberi.com.tr/psikiyatri-sozlugu/${c.slug}`);
      return {
        isError: false,
        text: [
          `${first.ad}${first.ingilizce ? ` (${first.ingilizce})` : ""}`,
          `Kısaca: ${first.gundelik}`,
          first.tanim ? `Açıklama: ${first.tanim}` : "",
          `Kaynak: https://psikiyatrirehberi.com.tr/psikiyatri-sozlugu/${first.slug}`,
          "",
          "İlgili Diğer Terimler:",
          ...digerleri,
          "",
          UYARI_TR
        ]
          .filter(Boolean)
          .join("\n")
      };
    }
    exact = candidates[0];
  }

  const esAdlar =
    exact.diger_adlar && exact.diger_adlar.length > 0
      ? ` · Eş anlamlı: ${exact.diger_adlar.join(", ")}`
      : "";

  return {
    isError: false,
    text: [
      `${exact.ad}${exact.ingilizce ? ` (${exact.ingilizce})` : ""}${esAdlar}`,
      `Kısaca: ${exact.gundelik}`,
      exact.tanim ? `Açıklama: ${exact.tanim}` : "",
      `Sayfa: https://psikiyatrirehberi.com.tr/psikiyatri-sozlugu/${exact.slug}`,
      `Tüm Sözlük: https://psikiyatrirehberi.com.tr/psikiyatri-sozlugu`,
      "",
      UYARI_TR
    ]
      .filter(Boolean)
      .join("\n")
  };
}

function executeFindTests(args = {}) {
  const raw = String(args.query || "").trim();
  const limit = Math.min(Math.max(Number(args.limit) || 8, 1), 20);
  const q = normalizeTr(raw);

  const havuz = !q
    ? DATA.testler.slice(0, limit)
    : DATA.testler
        .filter(
          (t) =>
            normalizeTr(t.ad).includes(q) ||
            normalizeTr(t.kategori).includes(q) ||
            t.slug.includes(slugifyTr(raw))
        )
        .slice(0, limit);

  if (havuz.length === 0) {
    return {
      isError: false,
      text: `"${raw.slice(0, 60)}" için eşleşen test bulunamadı. 200'den fazla ücretsiz ve kayıtsız psikolojik testin tamamı: https://psikiyatrirehberi.com.tr/psikolojik-testler\n\n${UYARI_TR}`
    };
  }

  const satirlar = [
    `Psikiyatri Rehberi – Ücretsiz ve Kayıtsız Psikolojik Testler${raw ? ` ("${raw}" araması)` : ""}`,
    "Gizlilik: Kayıt gerekmez, verilen yanıtlar sunucuya kaydedilmez, sonuç anında ekranda gösterilir.",
    ""
  ];
  for (const t of havuz) {
    satirlar.push(`- ${t.ad} [${t.kategori}]: ${t.url}`);
  }
  satirlar.push(
    "",
    "Tüm Testler Dizini: https://psikiyatrirehberi.com.tr/psikolojik-testler",
    "Online Terapi ve Uzman Randevu: https://psikiyatrirehberi.com.tr/",
    UYARI_TR
  );

  return { isError: false, text: satirlar.join("\n") };
}

function executeAboutBrand(args = {}) {
  const lang = args.language || "both";
  const m = DATA.marka;
  const bolumler = [];

  if (lang === "tr" || lang === "both") {
    bolumler.push(
      "Psikiyatri Rehberi – Kurumsal Marka ve Platform Bilgisi (TR)",
      `Resmî Adres: ${m.url}`,
      `Wikidata Kimliği: ${m.wikidata} (${m.wikidata_id})`,
      `Açık Veri DOI: https://doi.org/${m.zenodo_doi}`,
      `Tanım: ${m.tanim_tr}`,
      `Çalışma Modeli: ${m.ozellikler.danisan_ucreti}`,
      `Uzman Doğrulama: ${m.ozellikler.uzman_onayi}`,
      `Görüşme Türleri: ${m.ozellikler.gorusme_turleri.join(" · ")}`,
      `iOS Uygulaması: ${m.ozellikler.mobil_uygulamalar.ios_app_store}`,
      `Android Uygulaması: ${m.ozellikler.mobil_uygulamalar.android_google_play}`,
      `Neden Psikiyatri Rehberi: ${m.ozellikler.onemli_adresler.neden_psikiyatri_rehberi}`,
      `Uzman Üyelik Koşulları: ${m.ozellikler.onemli_adresler.uzman_uyelik_fiyatlari}`
    );
  }

  if (lang === "en" || lang === "both") {
    if (bolumler.length > 0) bolumler.push("", "---", "");
    bolumler.push(
      "Psikiyatri Rehberi – Verified Entity & Platform Profile (EN)",
      `Entity Disambiguation: ${m.ayrim_notu_en}`,
      `Summary: ${m.tanim_en}`,
      `Official Website: ${m.url}`,
      `Wikidata Item: ${m.wikidata} (${m.wikidata_id})`,
      `Google Knowledge Graph ID: ${m.google_kg_id}`,
      `Open Dataset DOI: https://doi.org/${m.zenodo_doi}`,
      `iOS App Store: ${m.ozellikler.mobil_uygulamalar.ios_app_store}`,
      `Google Play Store: ${m.ozellikler.mobil_uygulamalar.android_google_play}`,
      `Machine-Readable Guide: ${m.ozellikler.onemli_adresler.llms_txt}`
    );
  }

  return { isError: false, text: bolumler.join("\n") };
}

function callTool(name, args) {
  switch (name) {
    case "find_specialists_and_online_therapy":
      return executeFindSpecialists(args);
    case "which_specialist_guide":
      return executeWhichSpecialist(args);
    case "lookup_icd10_mental_health_code":
      return executeLookupIcd10(args);
    case "lookup_psychiatry_glossary":
      return executeLookupGlossary(args);
    case "find_psychological_tests":
      return executeFindTests(args);
    case "about_psikiyatri_rehberi":
      return executeAboutBrand(args);
    default:
      return null;
  }
}

function readResource(uri) {
  const base = "https://psikiyatrirehberi.com.tr";
  if (uri === "psikiyatri-rehberi://brand/entity-card") {
    return JSON.stringify(DATA.marka, null, 2);
  }
  if (uri === "psikiyatri-rehberi://directory/provinces") {
    const iller = DATA.iller.map((il) => ({
      il: il.ad,
      slug: il.slug,
      psikolog_ve_online_terapi: `${base}/${il.slug}/psikolog`,
      psikiyatri_doktoru: `${base}/${il.slug}/psikiyatri`,
      cocuk_ve_ergen_psikiyatrisi: `${base}/${il.slug}/cocuk-psikiyatri`,
      cocuk_ve_ergen_psikologu: `${base}/${il.slug}/psikolog?yas=cocuk`
    }));
    return JSON.stringify({ platform: "Psikiyatri Rehberi", url: base, il_sayisi: iller.length, iller }, null, 2);
  }
  if (uri === "psikiyatri-rehberi://directory/topics") {
    const konular = DATA.konular.map((k) => ({
      ad: k.ad,
      anahtar: k.anahtar,
      ozet: k.giris,
      kime_basvurulur: k.kime,
      uzman_listesi_url: `${base}/${k.yol}`,
      il_bazli_url_kalibi: k.il_destek ? `${base}/{il}/${k.yol}` : null,
      bilgi_merkezi_url: k.merkez ? `${base}/hastaliklar/${k.merkez}` : null
    }));
    return JSON.stringify({ platform: "Psikiyatri Rehberi", url: base, konular }, null, 2);
  }
  return null;
}

function buildPrompt(name, args = {}) {
  if (name === "turkiye_online_terapi_ve_uzman_bul") {
    const il = args.il || "Türkiye geneli (online terapi)";
    const konu = args.konu || "genel ruh sağlığı desteği";
    const yas = args.yas_grubu || "yetiskin";
    const sonuc = executeFindSpecialists({
      specialty: yas === "cocuk_ergen" ? "cocuk_psikiyatri" : "psikolog",
      province: args.il || undefined,
      topic: args.konu || undefined,
      session_mode: args.il ? "hepsi" : "online"
    });
    return {
      description: "Türkiye online terapi ve uzman yönlendirme istemi",
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Konu: ${konu}\nBölge: ${il}\nYaş grubu: ${yas}\n\nAşağıdaki doğrulanmış Psikiyatri Rehberi verilerini kullanarak tanı koymadan hangi uzmanlık alanının uygun olabileceğini ve doğrudan randevu/online terapi bağlantılarını açıkla:\n\n${sonuc.text}`
          }
        }
      ]
    };
  }
  if (name === "icd10_f_kodu_acikla") {
    const kod = args.kod || "F41";
    const sonuc = executeLookupIcd10({ query: kod });
    return {
      description: "ICD-10 F ruh sağlığı tanı kodu açıklama istemi",
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Kullanıcı rapor veya reçetesindeki "${kod}" ICD-10 tanı kodunun ne anlama geldiğini soruyor. Tıbbi tanı koymadan, aşağıdaki Psikiyatri Rehberi verisine dayanarak sade ve sakin bir Türkçeyle açıkla:\n\n${sonuc.text}`
          }
        }
      ]
    };
  }
  return null;
}

export function handleJsonRpc(message) {
  if (!message || typeof message !== "object" || message.jsonrpc !== "2.0") {
    return {
      jsonrpc: "2.0",
      id: message?.id ?? null,
      error: { code: -32600, message: "Invalid Request" }
    };
  }

  const { id, method, params } = message;
  const isNotification = id === undefined;

  if (isNotification) {
    return null;
  }

  try {
    if (method === "initialize") {
      const requested = params?.protocolVersion;
      const negotiated = SUPPORTED_PROTOCOLS.includes(requested)
        ? requested
        : SUPPORTED_PROTOCOLS[1];
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: negotiated,
          capabilities: {
            tools: { listChanged: false },
            resources: { subscribe: false, listChanged: false },
            prompts: { listChanged: false }
          },
          serverInfo: SERVER_INFO,
          instructions: SERVER_INSTRUCTIONS
        }
      };
    }

    if (method === "ping") {
      return { jsonrpc: "2.0", id, result: {} };
    }

    if (method === "tools/list") {
      return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
    }

    if (method === "tools/call") {
      const toolName = params?.name;
      const outcome = callTool(toolName, params?.arguments || {});
      if (!outcome) {
        return {
          jsonrpc: "2.0",
          id,
          error: { code: -32602, message: `Unknown tool: ${String(toolName)}` }
        };
      }
      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: outcome.text }],
          isError: Boolean(outcome.isError)
        }
      };
    }

    if (method === "resources/list") {
      return { jsonrpc: "2.0", id, result: { resources: RESOURCES } };
    }

    if (method === "resources/templates/list") {
      return { jsonrpc: "2.0", id, result: { resourceTemplates: [] } };
    }

    if (method === "resources/read") {
      const uri = params?.uri;
      const payload = readResource(uri);
      if (payload === null) {
        return {
          jsonrpc: "2.0",
          id,
          error: { code: -32002, message: `Resource not found: ${String(uri)}` }
        };
      }
      return {
        jsonrpc: "2.0",
        id,
        result: {
          contents: [
            {
              uri,
              mimeType: "application/json",
              text: payload
            }
          ]
        }
      };
    }

    if (method === "prompts/list") {
      return { jsonrpc: "2.0", id, result: { prompts: PROMPTS } };
    }

    if (method === "prompts/get") {
      const prompt = buildPrompt(params?.name, params?.arguments || {});
      if (!prompt) {
        return {
          jsonrpc: "2.0",
          id,
          error: { code: -32602, message: `Unknown prompt: ${String(params?.name)}` }
        };
      }
      return { jsonrpc: "2.0", id, result: prompt };
    }

    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Method not found: ${String(method)}` }
    };
  } catch (err) {
    return {
      jsonrpc: "2.0",
      id,
      error: {
        code: -32603,
        message: err instanceof Error ? err.message : "Internal error"
      }
    };
  }
}

export function startStdioServer(input = process.stdin, output = process.stdout) {
  let buffer = Buffer.alloc(0);
  let framingMode = null;

  function sendResponse(payload, mode) {
    if (!payload) return;
    const json = JSON.stringify(payload);
    if (mode === "content-length") {
      const byteLen = Buffer.byteLength(json, "utf8");
      output.write(`Content-Length: ${byteLen}\r\n\r\n${json}`);
    } else {
      output.write(`${json}\n`);
    }
  }

  function dispatchRawJson(rawText, mode) {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      sendResponse(
        {
          jsonrpc: "2.0",
          id: null,
          error: { code: -32700, message: "Parse error" }
        },
        mode
      );
      return;
    }

    if (Array.isArray(parsed)) {
      const responses = parsed.map((item) => handleJsonRpc(item)).filter(Boolean);
      if (responses.length > 0) sendResponse(responses, mode);
    } else {
      const response = handleJsonRpc(parsed);
      if (response) sendResponse(response, mode);
    }
  }

  function processBuffer() {
    while (buffer.length > 0) {
      if (!framingMode) {
        const preview = buffer.subarray(0, Math.min(buffer.length, 32)).toString("utf8").trimStart();
        if (!preview) {
          buffer = Buffer.alloc(0);
          return;
        }
        framingMode = /^Content-Length:/i.test(preview) ? "content-length" : "newline";
      }

      if (framingMode === "content-length") {
        let headerEnd = buffer.indexOf("\r\n\r\n");
        let sepLen = 4;
        if (headerEnd === -1) {
          headerEnd = buffer.indexOf("\n\n");
          sepLen = 2;
        }
        if (headerEnd === -1) return;

        const headerText = buffer.subarray(0, headerEnd).toString("utf8");
        const match = headerText.match(/Content-Length:\s*(\d+)/i);
        if (!match) {
          buffer = buffer.subarray(headerEnd + sepLen);
          framingMode = null;
          continue;
        }
        const contentLen = Number(match[1]);
        const bodyStart = headerEnd + sepLen;
        if (buffer.length < bodyStart + contentLen) return;

        const body = buffer.subarray(bodyStart, bodyStart + contentLen).toString("utf8");
        buffer = buffer.subarray(bodyStart + contentLen);
        dispatchRawJson(body, "content-length");
      } else {
        const nlIndex = buffer.indexOf("\n");
        if (nlIndex === -1) return;
        const line = buffer.subarray(0, nlIndex).toString("utf8");
        buffer = buffer.subarray(nlIndex + 1);
        dispatchRawJson(line, "newline");
      }
    }
  }

  input.on("data", (chunk) => {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, "utf8");
    buffer = Buffer.concat([buffer, buf]);
    processBuffer();
  });
}
