# Git Görev Oyunu — Squad 02

Squad 02 üyelerine Git ve GitHub'ı **gerçek terminal komutları ve izole bir pratik repo** üzerinden öğreten, 7 seviyeli ve puanlı görev sitesi.

Bu site Git'i simüle etmez: oyuncu komutları kendi bilgisayarında ve GitHub'daki pratik repoda gerçekten çalıştırır; site her seviyede komutun ne yaptığını ve neden öyle çalıştığını anlatır, terminal çıktısı veya GitHub public API üzerinden görevi doğrular ve puan/rozet verir.

## Özellikler

- **7 kilitsiz seviye:** Commit, Dallar, GitHub, PR Akışı, Çakışma, Kurtarma ve Final (ClickUp tarzı görev kartı + yazdırılabilir başarı sertifikası).
- **4 görev türü:** `quiz` (+10), `paste` (+20, yalnızca tarayıcıda işlenir), `github` (+30, `sessionStorage` önbellekli public API + hata durumunda `self` geçişi), `self` (+5).
- **Puan ve rozet sistemi:** Her görev bir kez puan verir, ipucu `-3`, çözüm `-10` (puan negatife inmez), seviye bitirme bonusu `+20`, 5 rozet ve onaylı "İlerlemeyi sıfırla" düğmesi. Tüm ilerleme `localStorage`'da güvenle saklanır.
- **Açık/koyu tema, kopyalanabilir kod blokları ve statik SVG mantık şemaları.**
- **İçerik koddan ayrıdır:** `src/levels/seviye-1.json` … `src/levels/seviye-7.json`.

## Yerel Kurulum ve Komutlar

Gereksinim: Node.js 20+ (önerilen 22) ve npm.

```bash
npm install
npm run dev      # geliştirme sunucusu
npm test         # Vitest birim testleri
npm run build    # TypeScript kontrolü + üretim paketi (dist/)
```

## Pratik Repo ve Hedef Dal Ayarı

Tüm uygulamalı GitHub görevleri **yalnızca ayrı ve izole bir pratik repo** üzerinden çalışır.

1. `src/config.ts` dosyasını açıp pratik repo adresini ve hedef dalı güncelleyin:
   ```ts
   export const PRACTICE_REPO = 'kullanici-veya-org/pratik-repo-adi';
   export const BASE_BRANCH = 'main';
   ```
2. Repo sahibi olarak pratik repoda şu hazırlıkları yapın:
   - Repoyu **public** açın (site kimlik doğrulamasız GitHub public API kullanır, token gerektirmez).
   - Öğrencileri collaborator olarak ekleyin.
   - `main` (veya `BASE_BRANCH`) dalına **Branch Protection / Ruleset** ekleyip doğrudan push'u engelleyin (Seviye 4'teki reddedilen push görevi için).
   - Seviye 5 için aynı dosyanın aynı satırını değiştiren hazır çakışma dalları (`senaryo/cakisma-a` ve `senaryo/cakisma-b`) oluşturun.

## GitHub Pages ile Yayınlama

1. `vite.config.ts` içinde `base` ayarı GitHub Actions çalışırken `GITHUB_REPOSITORY` üzerinden repo adından otomatik alınır (yerelde varsayılan `/git-oyunu/`).
2. GitHub repo ayarlarında **Settings → Pages → Build and deployment → Source** seçeneğini **GitHub Actions** yapın.
3. `main` dalına her push edildiğinde `.github/workflows/deploy.yml` otomatik olarak `npm ci` → `npm test` → `npm run build` → Pages yayını adımlarını çalıştırır.

## Proje Yapısı

```text
.github/workflows/deploy.yml   # GitHub Pages dağıtım hattı
src/
  config.ts                    # PRACTICE_REPO ve BASE_BRANCH ayarları
  types/level.ts               # Seviye ve görev JSON şeması
  levels/seviye-1..7.json      # Seviye içerikleri (koddan ayrı)
  validators/                  # Terminal çıktısı doğrulayıcıları + testleri
  github/                      # GitHub public API doğrulama + sessionStorage önbellek
  game/                        # Puanlama, rozetler, güvenli localStorage, şablon çözücü
  components/                  # Anlatım, SVG şema, görev kartları, sertifika ve üst çubuk
```
