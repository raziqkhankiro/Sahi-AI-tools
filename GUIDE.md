# Sahi AI Tools — Links Page Guide (Roman Urdu)

Live page: https://sahi-ai-tools.vercel.app
Links wali Sheet: https://docs.google.com/spreadsheets/d/1L9uep5P1wSa0q8HoD4i5_o-8RN_gNbv3d6raPshO5yE/edit?usp=drivesdk
Clicks wali private Sheet: https://docs.google.com/spreadsheets/d/1PZH4lPuKkr6B86pCTwOihBo0GlqDtxuY2ldGcAU8Lws/edit?usp=drivesdk
GitHub repo: https://github.com/raziqkhankiro/Sahi-AI-tools

## Naya link add karna (bina code ke)
1. Links wali Sheet kholo.
2. Sab se neeche ek nayi row bharo:
   - `reel_number` — reel ka number (nayi reel ka agla number, jaise 10)
   - `reel_title` — reel ka naam, jaise "Prism Download Manager — free IDM alternative"
   - `keyword` — comment wala keyword, jaise PRISM
   - `tool_name` — tool ka naam
   - `description` — chhoti si line, tool kya karta hai
   - `url` — poora link, https:// ke sath
   - `button_text` — button par kya likha aaye, aam tor par "Kholo"
   - `note` — reel ke baare mein khaas baat (sirf pehli row mein likhna kaafi hai)
   - `age18` — sirf 18+ wale tools par "18+" likho, warna khaali chhoro
3. Page refresh karo. Naya link khud aa jayega, nayi reel sab se upar dikhegi. Code chhoona nahi parega.

Ek reel ke jitne tools hon, utni rows banao, reel_number aur reel_title sab mein wohi rakho.

## Link badalna ya hatana
- Badalna: Sheet mein us row ka `url` (ya naam/description) badal do, page refresh par naya dikhega.
- Hatana: Sheet mein us row ko select karke delete kar do (row par right-click → Delete row). Page se link hat jayega.

## Backup se link hatana
Page ke andar maujooda links ka ek backup bhi rakha hai, taake Sheet kabhi load na ho to page khaali na dikhe.
- Aam haal mein Sheet se hataya gaya link page se hat jata hai, backup sirf tab dikhta hai jab Sheet load na ho.
- Agar koi link backup se bhi hamesha ke liye hatana hai, to code badalna parega: repo ki `data/links.csv` se wo row hatao aur commit kar do (ya Muse ko bol do). Vercel khud dobara deploy kar dega.

## Click count dekhna
- Clicks wali private Sheet kholo (link upar hai). Har tool ki ek row hogi: `tool_name`, `reel_number`, `clicks` (kitni dafa khula), `last_click` (aakhri click ka time).
- Ye Sheet private hai, sirf tumhein nazar aati hai. Kisi ko share mat karo.

## Click counter ka tareeqa (kaise kaam karta hai)
1. User page par kisi tool ka button dabata hai.
2. Page peeche se sirf tool ka naam aur reel number `/api/click` ko bhejta hai. User ka naam, number, IP — kuch save nahi hota.
3. `/api/click` (Vercel par chhota sa function, code repo mein `api/click.js`) ye signal tumhari private Sheet ke Apps Script ko bhejta hai.
4. Apps Script (code repo mein `apps-script/Code.gs`) us tool ki row mein count ek barha deta hai aur time likh deta hai. Naya tool ho to nayi row bana deta hai.

### Counter chalu karne ke one-time steps (sirf ek dafa)
1. Clicks wali private Sheet kholo → upar menu **Extensions → Apps Script**.
2. Wahan jo purana code hai wo hata kar repo ki `apps-script/Code.gs` file ka poora code paste karo, save karo.
3. Upar **Deploy → New deployment** → type **Web app** chuno.
4. **Execute as: Me** rakho, **Who has access: Anyone** rakho, Deploy dabao. Google ijazat mange to apne account se allow kar do.
5. Jo Web app URL mile, wo copy karo.
6. Vercel dashboard mein project `sahi-ai-tools` → **Settings → Environment Variables** → naam `CLICK_WEBHOOK_URL`, value wo URL, save karo.
7. Project ko ek dafa redeploy karo (Deployments → sab se upar wali par ⋯ → Redeploy), taake naya variable lag jaye.
8. Page par kisi tool ka button dabao, phir Clicks Sheet dekho — count aa jana chahiye.

Note: "Anyone" access ka matlab hai signal bhejne wala page script ko chala sakta hai, lekin Sheet khud private rehti hai, koi use dekh ya badal nahi sakta.

## Sheet public/private ka matlab
- **Links wali Sheet** "link wala dekh sakta hai" par hai. Is mein sirf tool ke naam, description aur links hain — yehi cheezain page par sab ko nazar aati hain. Koi edit nahi kar sakta, tumhara email nazar nahi aata. Ye is liye zaroori hai taake page Sheet se links parh sake.
- **Clicks wali Sheet** bilkul private hai, kisi ko share nahi. Counts sirf tum dekh sakte ho.

## Vercel auto deploy kaise kaam karta hai
- Page ka code GitHub repo `raziqkhankiro/Sahi-AI-tools` mein hai.
- Vercel project ko repo se jodna hai (ek dafa ka kaam, neeche steps hain). Judne ke baad repo mein jab bhi naya commit jayega, Vercel khud page dobara deploy kar dega. Live link wohi rahega: https://sahi-ai-tools.vercel.app
- Jodne ke steps: Vercel dashboard → project `sahi-ai-tools` → Settings → Git → Connect Git Repository → GitHub → `raziqkhankiro/Sahi-AI-tools` chuno. Production branch `main` rakho.
- Sheet mein row add karne se deploy ki zaroorat nahi, page server par Sheet se taaza links parh kar banta hai (5 minute cache).
- Icons repo mein text (base64) ki shakal mein hain, deploy ke waqt build script unhein asal PNG bana deta hai.

## Test steps
1. **Nayi row test:** Links Sheet mein ek test row add karo (reel_number 99, tool_name "Test Tool", url koi bhi), page refresh karo — Test Tool sab se upar nazar aana chahiye. Phir wo row delete kar do.
2. **Click test:** Page par kisi tool ka button dabao, phir Clicks Sheet kholo — us tool ka count barha hona chahiye. (Pehle counter ke one-time steps poore hon.)
3. **Mobile test:** Phone ke Chrome mein https://sahi-ai-tools.vercel.app kholo — search bar aur cards nazar aane chahiye, aur Chrome apna native install banner dikha sakta hai. Search mein "prism" likho, sirf Prism wala card rehna chahiye.

## App install kaise hota hai
- Page ka apna koi install banner nahi hai. Android Chrome mein page khulne par **Chrome khud apna native install banner** dikhata hai (jab browser ko lage ke user install kar sakta hai). Wahan se Install dabane par home screen par Sahi AI Tools ka icon ban jata hai.
- Backup ke tor par header mein ek chhota **Install** button bhi hai. Ye sirf tab nazar aata hai jab install mumkin ho; dabane par wohi Chrome wala install prompt khulta hai. App install ho jaye to button khud chhup jata hai.
- Instagram ke andar wale browser mein install nahi hota. Wahan page ke upar "Chrome mein kholo" ki hidayat aati hai — ⋮ menu → Open in Chrome. Phir Chrome mein native banner aayega.
- iPhone Safari mein header ke neeche chhoti si line aati hai: Share → Add to Home Screen.

## Google Search Console / SEO (2027-01-02 se)
- Homepage, har reel ka apna page (`/reel/9` jaisa) aur `sitemap.xml` server par `api/render.js` banata hai. Saare links aur descriptions HTML mein pehle se hote hain, JavaScript par depend nahi.
- Har page par apna title, meta description, ek hi h1, canonical URL aur social preview (Open Graph + Twitter) tags hain. `robots.txt` Google ko sitemap ka rasta batata hai.
- Har reel ki 2-3 line ki asli tafseel `data/reels.mjs` mein hai. Nayi reel ki entry wahan na ho to tafseel tool ke naam/description se khud ban jati hai, page phir bhi ban jata hai.
- **Nayi reel add hone par:** sirf Sheet mein rows add karo. Takreeban 5 minute ke andar homepage par nayi reel sab se upar, us ka `/reel/N` page aur sitemap mein us ka URL, teeno khud update ho jate hain. Code ya deploy nahi chahiye. Behtar tafseel ke liye Muse `data/reels.mjs` mein entry add karke push kar dega, us se page ki description aur Instagram reel ka link bhi lag jayega.
- Jo reel abhi Sheet mein nahi gayi lekin `data/links.csv` (backup) mein hai, wo bhi site par dikhti hai. Jo reel Sheet mein hai, us ke liye Sheet hi asal hai.
- **Search Console verification:** Google jo meta tag de, us ki sirf `content` wali value Vercel project `sahi-ai-tools` mein environment variable `GOOGLE_SITE_VERIFICATION` mein set karo aur redeploy karo, tag har page par lag jayega. Ya tag Muse ko bhej do, wo laga dega. Verify hone ke baad Search Console mein Sitemaps mein `sitemap.xml` submit kar do.
- Purana URL `sahi-ai-tools-links.vercel.app` main site par redirect hota hai. Purani deployment URLs login-protected hain, Google unhein index nahi kar sakta, aur har page ka canonical main URL hi hai.
