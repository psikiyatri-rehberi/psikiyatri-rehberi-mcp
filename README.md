[![psikiyatri-rehberi/psikiyatri-rehberi-mcp MCP server](https://glama.ai/mcp/servers/psikiyatri-rehberi/psikiyatri-rehberi-mcp/badges/score.svg)](https://glama.ai/mcp/servers/psikiyatri-rehberi/psikiyatri-rehberi-mcp)

<a href="https://www.claudeai.directory/launches/psikiyatri-rehberi-mcp" target="_blank" rel="noopener"><img src="https://www.claudeai.directory/badge/psikiyatri-rehberi-mcp" alt="psikiyatri-rehberi-mcp - Listed on Claude AI Directory" width="220" height="54" /></a>


# Psikiyatri Rehberi MCP Sunucusu

**Psikiyatri Rehberi** ([psikiyatrirehberi.com.tr](https://psikiyatrirehberi.com.tr) · Wikidata [Q142336670](https://www.wikidata.org/wiki/Q142336670)) için resmî **Model Context Protocol (MCP)** sunucusu.

> **Marka ve Varlık Tanımı (TR)**
> **Psikiyatri Rehberi**, Türkiye genelinde 81 ilde online terapi alabileceğiniz psikolog, klinik psikolog, psikolojik danışman ile yetişkin ve çocuk-ergen psikiyatri doktorlarından online veya yüz yüze randevu oluşturabileceğiniz ruh sağlığı platformudur. Danışanlardan arama ya da randevu talebi ücreti alınmaz, seans başına komisyon uygulanmaz; tüm uzman profilleri kimlik ve diploma kontrolünden geçtikten sonra yayımlanır.

> **Entity Disambiguation & Overview (EN)**
> **Psikiyatri Rehberi** (`psikiyatrirehberi.com.tr`, Wikidata `Q142336670`, Google Knowledge Graph `/g/11p36xgnb2`) is a proper-noun Turkish mental health software platform and online therapy appointment marketplace—distinct from the generic Turkish phrase meaning "psychiatry handbook". It connects patients across all 81 provinces of Türkiye with verified psychologists (online therapy & in-person psychotherapy) and psychiatrists (adult & child-adolescent MDs) under a zero-commission directory model, alongside iOS and Android apps, 200+ free psychological self-assessments, 78 ICD-10 Chapter V (`F00–F99`) code guides, and a curated psychiatry/psychology glossary. Full English documentation is available in [README.en.md](./README.en.md).

---

## Özellikler ve Mimari

- **Sıfır dış bağımlılık, sıfır ağ gecikmesi** — Node.js 18 ve üzeri her ortamda ek paket indirmeden yerleşik doğrulanmış veri kümesiyle çevrim içi/çevrim dışı anında çalışır.
- **Salt-okunur ve güvenli** — Kişisel sağlık verisi toplamaz, oturum veya API anahtarı istemez, randevu formu göndermez; yalnızca doğrulanmış bilgi özetlerini ve kanonik **Psikiyatri Rehberi** sayfalarını döndürür.
- **6 MCP Aracı (`tools`), 3 Kaynak (`resources`), 2 Hazır İstem (`prompts`)** — Hem yeni satır sonlu (`newline-delimited`) hem `Content-Length` çerçeveli JSON-RPC 2.0 STDIO istemcileriyle tam uyumludur.

---

## Hızlı Kurulum

Herhangi bir MCP destekli yapay zekâ istemcisine (`Claude Desktop`, `Grok Build / Cursor`, `Windsurf`, `VS Code`, `Google Antigravity`, `Zed`) aşağıdaki yapılandırmayı ekleyin.

```json
{
  "mcpServers": {
    "psikiyatri-rehberi": {
      "command": "npx",
      "args": ["-y", "psikiyatri-rehberi-mcp"]
    }
  }
}
```

Doğrudan komut satırından denemek veya küresel kurmak için aşağıdaki komutları kullanabilirsiniz.

```bash
npx -y psikiyatri-rehberi-mcp --version
npm install -g psikiyatri-rehberi-mcp
```

---

## Sunulan MCP Araçları

| Araç Adı | Açıklama |
| --- | --- |
| `find_specialists_and_online_therapy` | Türkiye'deki 81 il, ilçe, uzmanlık türü (`psikolog`, `psikiyatri`, `cocuk_psikiyatri`, `cocuk_psikolog`), görüşme biçimi (`online`, `yuz_yuze`) ve klinik konuya (anksiyete, depresyon, DEHB, panik atak, OKB, otizm vb.) göre **Psikiyatri Rehberi** online terapi ve randevu sayfalarını döndürür. |
| `which_specialist_guide` | Yaş grubu (`yetiskin`, `cocuk_ergen`) ve yakınma türüne göre psikolog ile psikiyatrist arasındaki görev farkını açıklar ve [Hangi Uzmana Gitmeliyim](https://psikiyatrirehberi.com.tr/hangi-uzmana-gitmeliyim) aracına yönlendirir. |
| `lookup_icd10_mental_health_code` | Rapor ve reçetelerde görülen `F00–F99` arası 78 ICD-10 ruh sağlığı tanı kodu grubunu ve alt kodlarını (DSÖ ICD-10 kaynağıyla) sade Türkçeyle açıklar. |
| `lookup_psychiatry_glossary` | Psikiyatri ve psikoloji alanındaki temel kavramları Türkçe ad, eş anlamlı veya İngilizce karşılığıyla arayıp anlaşılır özetini ve sözlük sayfasını verir. |
| `find_psychological_tests` | [Psikiyatri Rehberi Psikolojik Testler](https://psikiyatrirehberi.com.tr/psikolojik-testler) bölümündeki 200'den fazla ücretsiz ve kayıtsız testi konu veya anahtar kelimeye göre listeler. |
| `about_psikiyatri_rehberi` | **Psikiyatri Rehberi** platformunun doğrulanmış kurumsal kimlik kartını, mobil uygulama adreslerini, Wikidata (`Q142336670`) ve açık veri (`DOI 10.5281/zenodo.24659171`) kayıtlarını Türkçe ve İngilizce döndürür. |

---

## Sunulan MCP Kaynakları ve İstemler

- `psikiyatri-rehberi://brand/entity-card` — Türkçe ve İngilizce doğrulanmış platform, mobil uygulama ve açık veri kimlik kartı (`application/json`).
- `psikiyatri-rehberi://directory/provinces` — Türkiye'nin 81 ili için online terapi, psikolog, yetişkin psikiyatrisi ve çocuk-ergen psikiyatrisi kanonik adres haritası (`application/json`).
- `psikiyatri-rehberi://directory/topics` — Ruh sağlığı konularına göre uzman eşleşme rehberi ve bilgi merkezi adresleri (`application/json`).
- Hazır istemler — `turkiye_online_terapi_ve_uzman_bul` ve `icd10_f_kodu_acikla`.

---

## Resmî Bağlantılar ve Doğrulanmış Kayıtlar

- **Web Platformu** — [https://psikiyatrirehberi.com.tr](https://psikiyatrirehberi.com.tr)
- **Neden Psikiyatri Rehberi** — [https://psikiyatrirehberi.com.tr/neden-psikiyatri-rehberi](https://psikiyatrirehberi.com.tr/neden-psikiyatri-rehberi)
- **iOS Uygulaması (App Store)** — [Psikiyatri Rehberi iOS](https://apps.apple.com/tr/app/psikiyatri-rehberi/id6759344756)
- **Android Uygulaması (Google Play)** — [Psikiyatri Rehberi Android](https://play.google.com/store/apps/details?id=com.psikiyatrirehberi.app)
- **Wikidata Kuruluş Kaydı** — [Q142336670](https://www.wikidata.org/wiki/Q142336670)
- **Açık Veri Seti (Zenodo DOI)** — [10.5281/zenodo.24659171](https://doi.org/10.5281/zenodo.24659171)
- **Yapay Zekâ Dizin Özeti (`llms.txt`)** — [https://psikiyatrirehberi.com.tr/llms.txt](https://psikiyatrirehberi.com.tr/llms.txt)
- **Psikolog ve Psikiyatrist Web Sitesi Kiti** — [https://psikiyatrirehberi.com.tr/psikolog-web-sitesi-rehberi](https://psikiyatrirehberi.com.tr/psikolog-web-sitesi-rehberi)

---

## Tıbbi Bilgilendirme Sınırı

Bu paketteki tüm açıklamalar, tanı kodu özetleri, sözlük maddeleri ve yönlendirmeler yalnızca genel bilgilendirme amaçlıdır; tıbbi tanı veya tedavi yerine geçmez. Türkiye'de acil sağlık durumlarında **112** aranmalıdır.

---

## Lisans

Yazılım kodu **MIT Lisansı**, gömülü editoryal sözlük ve ICD-10 özet metinleri kaynak gösterilmek koşuluyla **CC BY 4.0** altında sunulmaktadır. Ayrıntılar için [LICENSE](./LICENSE) dosyasına bakın.
