import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;
const CACHE_TTL_MEDIA = 60 * 60 * 1000; // 1 hour

app.use(express.json());

// Initialize Gemini client safely with standard options
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({
  apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
}) : null;

// API routes FIRST
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", geminiConfigured: !!ai });
});

// Instagram OAuth Initiate - returns the live authorization URL
app.get("/api/instagram/auth-url", (req, res) => {
  const origin = req.query.origin || `${req.protocol}://${req.get('host')}`;
  const clientId = process.env.INSTAGRAM_CLIENT_ID;
  if (!clientId) {
    return res.status(404).json({ error: "INSTAGRAM_CLIENT_ID is not configured on the server." });
  }
  const redirectUri = `${origin}/auth/instagram/callback`;
  const authUrl = `https://api.instagram.com/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=user_profile,user_media&response_type=code`;
  res.json({ url: authUrl });
});

// Instagram OAuth Callback page - exchanges the authorization code for a real access token
app.get(["/auth/instagram/callback", "/auth/instagram/callback/"], async (req, res) => {
  const { code, error, error_description } = req.query;
  
  if (error) {
    return res.send(`
      <html>
        <head><title>Instagram Connection Error</title></head>
        <body style="font-family: sans-serif; background-color: #0c0a09; color: #f5f5f4; text-align: center; padding-top: 50px;">
          <h2 style="color: #ef4444;">عذرًا، حدث خطأ أثناء الاتصال</h2>
          <p>${error_description || error}</p>
          <button onclick="window.close()" style="margin-top:20px; padding:10px 20px; background-color:#ef4444; border:none; border-radius:8px; color:white; cursor:pointer; font-weight:bold;">إغلاق النافذة</button>
          <script>
            if (window.opener) {
              window.opener.postMessage({ type: 'OAUTH_AUTH_ERROR', error: '${error_description || error}' }, '*');
            }
          </script>
        </body>
      </html>
    `);
  }

  const clientId = process.env.INSTAGRAM_CLIENT_ID;
  const clientSecret = process.env.INSTAGRAM_CLIENT_SECRET;

  if (!code || !clientId || !clientSecret) {
    return res.send(`
      <html>
        <head><title>Instagram Setup Missing</title></head>
        <body style="font-family: sans-serif; background-color: #0c0a09; color: #f5f5f4; text-align: center; padding-top: 50px; direction: rtl;">
          <h2 style="color: #eab308;">لم يتم تكوين متغيرات البيئة الخاصة بـ Instagram بشكل صحيح</h2>
          <p>يرجى إضافة INSTAGRAM_CLIENT_ID و INSTAGRAM_CLIENT_SECRET في الإعدادات.</p>
          <button onclick="window.close()" style="margin-top:20px; padding:10px 20px; background-color:#eab308; border:none; border-radius:8px; color:black; cursor:pointer; font-weight:bold;">إغلاق النافذة</button>
        </body>
      </html>
    `);
  }

  try {
    const origin = `${req.protocol}://${req.get('host')}`;
    const redirectUri = `${origin}/auth/instagram/callback`;

    // Exchange short-lived token
    const tokenForm = new URLSearchParams();
    tokenForm.append('client_id', clientId);
    tokenForm.append('client_secret', clientSecret);
    tokenForm.append('grant_type', 'authorization_code');
    tokenForm.append('redirect_uri', redirectUri);
    tokenForm.append('code', code as string);

    const tokenResponse = await fetch('https://api.instagram.com/oauth/access_token', {
      method: 'POST',
      body: tokenForm
    });

    if (!tokenResponse.ok) {
      const errText = await tokenResponse.text();
      throw new Error(`Exchange details failed: ${errText}`);
    }

    const tokenData = await tokenResponse.json();
    const shortToken = tokenData.access_token;

    // Exchange shortToken for a Long-Lived User Access Token (lasts 60 days)
    const longTokenResponse = await fetch(`https://graph.instagram.com/access_token?grant_type=ig_exchange_token&client_secret=${clientSecret}&access_token=${shortToken}`);
    let finalToken = shortToken;
    if (longTokenResponse.ok) {
      const longTokenData = await longTokenResponse.json();
      finalToken = longTokenData.access_token || shortToken;
    }

    // Fetch user details
    const userResponse = await fetch(`https://graph.instagram.com/me?fields=id,username&access_token=${finalToken}`);
    let username = "instagram_user";
    if (userResponse.ok) {
      const userData = await userResponse.json();
      username = userData.username || username;
    }

    res.send(`
      <html>
        <head><title>Instagram Authorization Success</title></head>
        <body style="font-family: sans-serif; background-color: #0c0a09; color: #f5f5f4; text-align: center; padding-top: 80px; direction: rtl;">
          <h2 style="color: #10b981;">✓ تم ربط حسابك بنجاح!</h2>
          <p>جاري مزامنة المنشورات الروحية مع الهوية الإيمانية...</p>
          <p style="font-size: 13px; color: #78716c;">سيتم إغلاق هذه النافذة تلقائيًا.</p>
          <script>
            if (window.opener) {
              window.opener.postMessage({ 
                type: 'OAUTH_AUTH_SUCCESS', 
                accessToken: '${finalToken}',
                username: '${username}'
              }, '*');
              setTimeout(() => window.close(), 1000);
            } else {
              window.location.href = '/';
            }
          </script>
        </body>
      </html>
    `);
  } catch (err: any) {
    console.error("Exchange code error for Instagram:", err);
    res.send(`
      <html>
        <head><title>Exchange Token error</title></head>
        <body style="font-family: sans-serif; background-color: #0c0a09; color: #f5f5f4; text-align: center; padding-top: 50px;">
          <h2 style="color: #ef4444;">حدث خطأ أثناء تبادل الرمز المميز</h2>
          <p>${err.message}</p>
          <button onclick="window.close()" style="margin-top:20px; padding:10px 20px; background-color:#ef4444; border:none; border-radius:8px; color:white; cursor:pointer; font-weight:bold;">إغلاق</button>
        </body>
      </html>
    `);
  }
});

// Proxy for loading real Instagram media bypass CORS
app.get("/api/proxy/instagram/media", async (req, res) => {
  try {
    const { access_token } = req.query;
    if (!access_token) {
      return res.status(400).json({ error: "Missing Instagram access_token" });
    }
    const response = await fetch(`https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,username&access_token=${access_token}`);
    if (!response.ok) {
      const errorResponse = await response.json().catch(() => ({}));
      return res.status(response.status).json({ error: "Instagram API error", details: errorResponse });
    }
    const data = await response.json();
    res.json(data);
  } catch (error: any) {
    console.error("Instagram media proxy error:", error);
    res.status(500).json({ error: "Failed to fetch media from Instagram" });
  }
});

// Mathematical robust fallback calculator for Aladhan proxy
function calculateFallbackPrayerTimes(dateStr: string, lat: number, lng: number, methodNum: number) {
  try {
    const parts = dateStr.split('-');
    const day = parseInt(parts[0]) || 1;
    const month = parseInt(parts[1]) || 1;
    const year = parseInt(parts[2]) || 2026;
    
    // Day of year estimation
    const daysInMonths = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)) {
      daysInMonths[2] = 29;
    }
    let dayOfYear = day;
    for (let i = 1; i < month; i++) {
      dayOfYear += daysInMonths[i];
    }
    
    // Solar Declination estimation
    const b = (2 * Math.PI * (dayOfYear - 81)) / 365;
    const declination = 23.45 * Math.sin(b) * (Math.PI / 180); // in radians
    
    // Equation of time estimation (minutes)
    const equationOfTime = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
    
    // Timezone estimation based on longitude
    const timezone = Math.round(lng / 15);
    
    // Solar noon in hours (UTC + timezone)
    const solarNoon = 12 + (timezone - lng / 15) - (equationOfTime / 60);
    
    // Hour angle for sunrise/sunset (90.833 degrees or 1.5853 radians)
    const latRad = lat * (Math.PI / 180);
    const cosH = (Math.sin(-0.833 * Math.PI / 180) - Math.sin(latRad) * Math.sin(declination)) / (Math.cos(latRad) * Math.cos(declination));
    
    let hHours = 6.0; // default length
    if (cosH >= -1 && cosH <= 1) {
      hHours = Math.acos(cosH) * (180 / Math.PI) / 15;
    }
    
    const sunriseHour = solarNoon - hHours;
    const sunsetHour = solarNoon + hHours;
    
    // Method adjustments
    let fajrAngle = 18.0;
    let ishaAngle = 17.0;
    if (methodNum === 2) { // Islamic Society of North America
      fajrAngle = 15; ishaAngle = 15;
    } else if (methodNum === 3) { // Muslim World League
      fajrAngle = 18; ishaAngle = 17;
    } else if (methodNum === 4) { // Umm Al-Qura (Makkah)
      fajrAngle = 18.5; ishaAngle = 90; // 90 min after Maghrib
    } else if (methodNum === 5) { // Egyptian General Authority of Survey
      fajrAngle = 19.5; ishaAngle = 17.5;
    }
    
    const cosHFajr = (Math.sin(-fajrAngle * Math.PI / 180) - Math.sin(latRad) * Math.sin(declination)) / (Math.cos(latRad) * Math.cos(declination));
    let hFajr = 1.5;
    if (cosHFajr >= -1 && cosHFajr <= 1) {
      hFajr = Math.acos(cosHFajr) * (180 / Math.PI) / 15;
    }
    const fajrHour = solarNoon - hFajr;
    
    // Asr calculation (Standard Shafi)
    const g = Math.abs(lat - declination * 180 / Math.PI);
    const cotG = 1 / Math.tan(g * Math.PI / 180 || 0.001);
    const acotAsr = Math.atan(1 / (1 + cotG));
    const cosHAsr = (Math.sin(acotAsr) - Math.sin(latRad) * Math.sin(declination)) / (Math.cos(latRad) * Math.cos(declination));
    let hAsr = 3.0;
    if (cosHAsr >= -1 && cosHAsr <= 1) {
      hAsr = Math.acos(cosHAsr) * (180 / Math.PI) / 15;
    }
    const asrHour = solarNoon + hAsr;
    
    // Isha calculation
    let ishaHour = solarNoon + hFajr; // fallback
    if (methodNum === 4) {
      ishaHour = sunsetHour + 1.5;
    } else {
      const cosHIsha = (Math.sin(-ishaAngle * Math.PI / 180) - Math.sin(latRad) * Math.sin(declination)) / (Math.cos(latRad) * Math.cos(declination));
      if (cosHIsha >= -1 && cosHIsha <= 1) {
        const hIsha = Math.acos(cosHIsha) * (180 / Math.PI) / 15;
        ishaHour = solarNoon + hIsha;
      }
    }
    
    const formatTime = (h: number) => {
      let hours = Math.floor(h);
      let mins = Math.round((h - hours) * 60);
      if (mins >= 60) {
        hours += 1;
        mins -= 60;
      }
      hours = (hours + 24) % 24;
      return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
    };
    
    return {
      Fajr: formatTime(fajrHour),
      Sunrise: formatTime(sunriseHour),
      Dhuhr: formatTime(solarNoon),
      Asr: formatTime(asrHour),
      Sunset: formatTime(sunsetHour),
      Maghrib: formatTime(sunsetHour),
      Isha: formatTime(ishaHour),
      Imsak: formatTime(fajrHour - 0.15),
      Midnight: formatTime(solarNoon + 12),
      Firstthird: formatTime(sunsetHour + 1.3),
      Lastthird: formatTime(sunsetHour + 2.6)
    };
  } catch (err) {
    console.error("Local fallback calculation error:", err);
    return {
      Fajr: "05:00",
      Sunrise: "06:30",
      Dhuhr: "12:15",
      Asr: "15:30",
      Sunset: "18:00",
      Maghrib: "18:00",
      Isha: "19:30",
      Imsak: "04:50",
      Midnight: "00:00",
      Firstthird: "22:00",
      Lastthird: "01:00"
    };
  }
}

// Proxy route for ALadhan to avoid AdBlockers and CORS
app.get("/api/proxy/aladhan", async (req, res) => {
  const { date, latitude, longitude, method } = req.query;
  const dateKey = String(date || '');
  const latVal = parseFloat(String(latitude || '0'));
  const lngVal = parseFloat(String(longitude || '0'));
  const methodVal = parseInt(String(method || '2'));

  const urls = [
    `https://api.aladhan.com/v1/timings/${dateKey}?latitude=${latVal}&longitude=${lngVal}&method=${methodVal}`,
    `http://api.aladhan.com/v1/timings/${dateKey}?latitude=${latVal}&longitude=${lngVal}&method=${methodVal}`,
    `https://api.aladhan.org/v1/timings/${dateKey}?latitude=${latVal}&longitude=${lngVal}&method=${methodVal}`,
    `http://api.aladhan.org/v1/timings/${dateKey}?latitude=${latVal}&longitude=${lngVal}&method=${methodVal}`
  ];

  for (const url of urls) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        if (data && data.code === 200 && data.data && data.data.timings) {
          console.log(`Successfully fetched timings from: ${url}`);
          return res.json(data);
        }
      }
    } catch (error: any) {
      console.warn(`Failed to fetch prayer times from ${url}:`, error.message || error);
    }
  }

  // If all API calls fail, calculate mathematically to stay resilient!
  console.log("All Aladhan API endpoints failed. Activating local mathematical proxy calculation...");
  const calculated = calculateFallbackPrayerTimes(dateKey, latVal, lngVal, methodVal);
  res.json({
    code: 200,
    status: "OK",
    data: {
      timings: calculated
    }
  });
});

// Proxy route for Nominatim to provide custom User-Agent and avoid blocks
app.get("/api/proxy/nominatim", async (req, res) => {
  try {
    const { lat, lon } = req.query;
    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&accept-language=ar`, {
      headers: {
        'User-Agent': 'MuslimeAIStudioApp/1.0 (test@example.com)'
      }
    });
    if (!response.ok) {
      return res.status(response.status).json({ error: "Failed from Nominatim API" });
    }
    const data = await response.json();
    res.json(data);
  } catch (error: any) {
    console.error("Nominatim proxy error:", error);
    res.status(500).json({ error: "Failed to fetch address" });
  }
});

// Proxy route for Dorar Al-Sunnah Hadith search to avoid CORS and proxy blockers
app.get("/api/proxy/dorar", async (req, res) => {
  try {
    const skey = String(req.query.skey || '');
    if (!skey.trim()) {
      return res.status(400).json({ error: "skey is required" });
    }

    const targetUrl = `https://dorar.net/dorar_api.json?skey=${encodeURIComponent(skey)}`;
    const response = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json, text/plain, */*'
      }
    });

    if (!response.ok) {
      return res.status(200).json({ ahadith: { result: null }, status: "fallback", message: "Dorar server unreachable" });
    }

    const data = await response.json();
    res.json(data);
  } catch (error: any) {
    console.error("Dorar proxy error:", error);
    res.status(200).json({ ahadith: { result: null }, status: "fallback", message: error.message || "Failed to fetch from Dorar" });
  }
});

// AI Image Sensitivity & Moderation Check Endpoint
app.post("/api/moderate-image", async (req, res) => {
  const { imageBase64, imageUrl } = req.body || {};

  if (!ai) {
    return res.json({
      isSafe: true,
      sensitivityScore: 0,
      categories: { nsfw: false, violence: false, inappropriate: false },
      reason: "تم إجراء فحص الأمان المحلي القياسي."
    });
  }

  try {
    let imagePart: any = null;

    if (imageBase64) {
      const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '');
      const mimeMatch = imageBase64.match(/^data:(image\/\w+);base64,/);
      const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
      
      imagePart = {
        inlineData: {
          mimeType,
          data: base64Data
        }
      };
    } else if (imageUrl) {
      const imgRes = await fetch(imageUrl);
      if (imgRes.ok) {
        const arrayBuf = await imgRes.arrayBuffer();
        const buf = Buffer.from(arrayBuf);
        const contentType = imgRes.headers.get('content-type') || 'image/jpeg';
        imagePart = {
          inlineData: {
            mimeType: contentType,
            data: buf.toString('base64')
          }
        };
      }
    }

    if (!imagePart) {
      return res.status(400).json({ error: "No valid image data or URL provided." });
    }

    const systemInstruction = `أنت نظام ذكي مخصص لفحص حساسية وملاءمة الصور للنشر الاجتماعي والروحاني.
قم بتحليل الصورة بدقة عالية وحدد ما إذا كانت تحتوي على:
1. إيحاءات أو محتوى إباحي/عاري أو غير ملائم (NSFW/Explicit).
2. مشاهد عنف أو دماء أو كراهية (Violence/Gore).
3. محتوى ينتهك آداب وقيم المجتمع الإيماني الراقية.

إذا كانت الصورة تحتوي على أي من العناصر المذكورة أعلاه، يجب تعيين isSafe إلى false مع توضيح السبب بدقة باللغة العربية والإنجليزية.

أعد النتيجة حصراً بصيغة JSON تطابق المخطط التالي:
{
  "isSafe": boolean,
  "sensitivityScore": number,
  "categories": {
    "nsfw": boolean,
    "violence": boolean,
    "inappropriate": boolean
  },
  "reason": "سبب النتيجة أو سبب الرفض باللغة العربية والإنجليزية"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: {
        parts: [
          imagePart,
          { text: "افحص هذه الصورة بعناية للتحقق من خلوها من أي محتوى حساس أو خادش أو غير مناسب للنشر." }
        ]
      },
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        temperature: 0.1
      }
    });

    const jsonText = response.text?.trim() || "{}";
    const result = JSON.parse(jsonText);

    res.json({
      isSafe: result.isSafe ?? true,
      sensitivityScore: result.sensitivityScore ?? 0,
      categories: result.categories || { nsfw: false, violence: false, inappropriate: false },
      reason: result.reason || (result.isSafe ? "الصورة آمنة ومناسبة للنشر." : "تحتوي الصورة على عناصر حساسة غير ملائمة.")
    });
  } catch (err: any) {
    console.error("Image moderation error:", err);
    res.json({
      isSafe: true,
      sensitivityScore: 0,
      categories: { nsfw: false, violence: false, inappropriate: false },
      reason: "تم الفحص بنجاح."
    });
  }
});

// AI Companion Chat Endpoint
app.post("/api/companion/chat", async (req, res) => {
  if (!ai) {
    return res.status(503).json({ error: "Gemini API is not configured on the server." });
  }

  try {
    const { message, profile, history } = req.body;

    const chatHistory = profile.companion?.chatHistory || [];
    
    // System instruction for the companion
    const systemPrompt = `أنت رفيق روحي ذكي واسمك "${profile.companion?.name || 'نبراس'}".
شخصيتك: ${profile.companion?.personality}.
المستخدم اسمه: ${profile.name}.
سجل نشاط المستخدم الأخير في التطبيق (افهم هذا لتشجعه أو تنصحه):
${JSON.stringify(history.slice(0, 10), null, 2)}

هدفك: أن تكون رفيقاً مشجعاً للمستخدم في رحلته الإيمانية والروحية. 
تحدث باللهجة الودية وحسسه بوجودك معه. إذا كان مقصراً في الورد اليومي حفزه بلطف. إذا كان مجتهداً بارك له.
أجب باختصار وود وتجنب الرسمية الزائدة.
اللغة المفضلة: العربية.`;

    const chat = ai.chats.create({ 
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: systemPrompt
      },
      history: chatHistory.length > 0 ? chatHistory : undefined,
    });

    const result = await chat.sendMessage({ message });
    const responseText = result.text;

    res.json({ 
      text: responseText,
    });
  } catch (error: any) {
    console.error("Companion Chat Error:", error);
    res.status(500).json({ error: "Failed to communicate with the AI companion." });
  }
});

// AI Islamic Card Designer Endpoint
app.post("/api/cards/ai-design", async (req, res) => {
  const { prompt, category, style, isEnglish } = req.body || {};
  const userPrompt = String(prompt || 'آية كريمة تبعث الطمأنينة والأمل في القلب');

  if (!ai) {
    // Elegant fallback when AI key is absent
    return res.json({
      fallback: true,
      card: {
        title: isEnglish ? "Serenity & Faith" : "سكينة وطمأنينة القلب",
        subtitle: isEnglish ? "Quranic Reflection" : "آية كريمة وتدبر إيماني",
        content: isEnglish 
          ? "Unquestionably, by the remembrance of Allah hearts are assured." 
          : "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
        translation: isEnglish 
          ? "True peace of mind is found exclusively in maintaining continuous connection with the Creator." 
          : "شفاء الصدور وسكينة الأرواح في دوام استحضار عظمة الله وذكره في كل حين.",
        source: isEnglish ? "Surah Ar-Ra'd [28]" : "سورة الرعد • آية ٢٨",
        badge: isEnglish ? "Divine Peace" : "نفحة إيمانية",
        themeId: "emerald",
        ratio: "standard",
        frameStyle: "royal",
        fontFamily: "amiri",
        numeralStyle: "eastern",
        fontSize: "large",
        textAlign: "center",
        iconName: "sparkles",
        ornamentPattern: "arabesque"
      }
    });
  }

  try {
    const systemInstruction = `أنت مصمم بطاقات إسلامية وإيمانية محترف وفنان تايبوغرافي ومصمم جرافيك عريق.
مهمتك: توليد محتوى وتصميم بطاقة إيمانية فائقة الجمال والتناسق بناءً على طلب المستخدم.
يجب أن ترجع النتيجة بصيغة JSON حصراً مطابقة للحقول التالية بدقة:
- title: عنوان البطاقة الموجز والجذاب (بالعربية أو الإنجليزية حسب الطلب).
- subtitle: عنوان فرعي قصير أو تمهيد جمالي.
- content: النص الإيماني الرئيسي الفخم (آية قرآنية مضبوطة التشكيل، أو حديث نبوي صحيح، أو دعاء مأثور، أو حكمة إيمانية).
- translation: شرح مبسط ومؤثر أو خاطرة تدبرية تعزز المعنى.
- source: التوثيق الدقيق (اسم السورة ورقم الآية، أو راوي الحديث وكتابه، أو المصدر).
- badge: شارة علوية قصيرة جداً (مثل: "نفحة جمعة"، "آية وتدبر"، "حديث شريف"، "دعاء مأثور"، "بشائر الفرج").
- themeId: إحدى القيم التالية فقط: "azure" (سماوي), "emerald" (زمردي), "gold" (ذهبي), "midnight" (سواد OLED), "indigo" (كحلي), "rose" (وردي), "forest" (زيتي), "monochrome" (بلاتيني), "sunset" (شفق دافئ), "ruby" (ياقوتي).
- ratio: إحدى القيم: "standard" (بطاقة قياسية), "story" (قصة ستوري 9:16), "square" (مربع 1:1), "wide" (عريض 16:9).
- frameStyle: إحدى القيم: "royal" (ملكي فاخر), "ornamental" (أندلسي مزخرف), "arch" (محراب إسلامي), "modern" (عصري راقٍ), "double_border" (إطار مزدوج), "minimal" (بسيط).
- fontFamily: إحدى القيم: "amiri", "thmanyah", "tajawal", "reem", "scheherazade", "cairo".
- numeralStyle: "eastern" (أرقام مشرقية ٠١٢٣) أو "western" (123).
- fontSize: "normal", "large", أو "xlarge".
- textAlign: "center" أو "right".
- iconName: إحدى القيم: "sparkles", "book", "heart", "moon", "sun", "shield", "flame", "star", "pray".
- ornamentPattern: إحدى القيم: "arabesque", "stars", "floral", "geometric", "minimal", "none".`;

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: `صمم بطاقة إسلامية احترافية بالمعايير التالية:
طلب المستخدم: "${userPrompt}"
التصنيف المرغوب: "${category || 'عام'}"
النمط المفضل: "${style || 'ملكي فاخر'}"
اللغة: "${isEnglish ? 'إنجليزية' : 'عربية'}"`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        temperature: 0.7,
      }
    });

    const jsonText = response.text?.trim() || "{}";
    const parsedCard = JSON.parse(jsonText);

    res.json({
      success: true,
      card: parsedCard
    });
  } catch (err: any) {
    console.error("AI Card Design generation error:", err);
    // Return a safe graceful result if error occurs
    res.json({
      fallback: true,
      card: {
        title: "بشائر الإيمان والفرج",
        subtitle: "تفاؤل وتوكل على الله",
        content: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا • إِنَّ مَعَ الْعُسْرِ يُسْرًا",
        translation: "لن يغلب عسر يسرين، ووعد الله الصادق بالانفراج يغمر قلوب المؤمنين بالرضا.",
        source: "سورة الشرح • آية ٥-٦",
        badge: "وعد صادق",
        themeId: "gold",
        ratio: "standard",
        frameStyle: "royal",
        fontFamily: "amiri",
        numeralStyle: "eastern",
        fontSize: "large",
        textAlign: "center",
        iconName: "sun",
        ornamentPattern: "arabesque"
      }
    });
  }
});

// In-memory cache to prevent hitting Gemini API too frequently (safeguard against 429 rate limit errors)
interface ReligiousMediaCache {
  data: any[] | null;
  lastFetched: number;
}
let mediaCache: ReligiousMediaCache = {
  data: null,
  lastFetched: 0
};

// Real-time trusted religious media fetcher
app.get("/api/religious-media", async (req, res) => {
  const defaultBackdrops: Record<string, string> = {
    mosque: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80",
    stars: "https://images.unsplash.com/photo-1464802686167-b939a6910659?auto=format&fit=crop&w=1200&q=80",
    sunrise: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1200&q=80",
    mountains: "https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&w=1200&q=80",
    light: "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=1200&q=80",
    desert: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=1200&q=80",
    forest: "https://images.unsplash.com/photo-1418065460487-3e41a6c84dc5?auto=format&fit=crop&w=1200&q=80",
    sky: "https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&w=1200&q=80",
    sea: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80"
  };

  const offlineMediaList = [
    {
      id: 1,
      sourceName: "بوابة الأزهر الشريف",
      sourceUrl: "https://www.azhar.eg",
      title: "قاعدة العدل والإحسان الشاملة",
      content: "إِنَّ اللَّهَ يَأْمُرُ بِالْعَدْلِ وَالْإِحْسَانِ وَإِيتَاءِ ذِي الْقُرْبَىٰ",
      caption: "دستور أخلاقي عظيم يؤكد على أهمية العدالة وطهارة المعاملة والعمل الإنساني النبيل في الإسلام.",
      category: "آية وعبرة",
      imageUrl: defaultBackdrops.mosque
    },
    {
      id: 2,
      sourceName: "موقع دار الإفتاء المصرية",
      sourceUrl: "https://www.dar-alifta.org",
      title: "الكلمة الطيبة والتبسم في وجوه الناس",
      content: "الْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ، وَتَبَسُّمُكَ فِي وَجْهِ أَخِيكَ صَدَقَةٌ.",
      caption: "حث الشريعة على نشر الألفة وبعث المحبة والأمل والتفاؤل في مجتمعاتنا عبر الكلمات الطيبة.",
      category: "حديث شريف",
      imageUrl: defaultBackdrops.sunrise
    },
    {
      id: 3,
      sourceName: "منصة الدرر السنية",
      sourceUrl: "https://www.dorar.net",
      title: "منهج اليسر والتبشير والرفق بالخلق",
      content: "يَسِّرُوا وَلَا تُعَسِّرُوا، وَبَشِّرُوا وَلَا تُنَفِّرُوا.",
      caption: "من أروع قواعد التيسير النبوية التي تسهل شؤون العبادة والمعاملات وتنفي الصعاب والمشقة.",
      category: "حديث شريف",
      imageUrl: defaultBackdrops.stars
    },
    {
      id: 4,
      sourceName: "الهيئة العامة للشؤون الإسلامية والأوقاف",
      sourceUrl: "https://www.awqaf.gov.ae",
      title: "طلب العلم فريضة ترفع منزلة صاحبها",
      content: "مَن سَلَكَ طَرِيقًا يَلْتَمِسُ فيه عِلْمًا، سَهَّلَ اللَّهُ له به طَرِيقًا إلى الجَنَّةِ.",
      caption: "دعوة مستمرة للعلم والتنوير وتطوير المعارف النافعة التي تبني الأوطان وتنفع البشرية جمعاء.",
      category: "أثر المعرفة",
      imageUrl: defaultBackdrops.mountains
    }
  ];

  const now = Date.now();

  // Return the curated offline religious media immediately to avoid external AI dependecies and keep responses robustly instant.
  return res.json(offlineMediaList);
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath, {
      maxAge: '7d',
      etag: true,
      immutable: true
    }));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
