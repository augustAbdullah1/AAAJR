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

// Proxy route for ALadhan to avoid AdBlockers and CORS
app.get("/api/proxy/aladhan", async (req, res) => {
  try {
    const { date, latitude, longitude, method } = req.query;
    const response = await fetch(`https://api.aladhan.com/v1/timings/${date}?latitude=${latitude}&longitude=${longitude}&method=${method}`);
    if (!response.ok) {
       return res.status(response.status).json({ error: "Failed from Aladhan API" });
    }
    const data = await response.json();
    res.json(data);
  } catch (error: any) {
    console.error("Aladhan proxy error:", error);
    res.status(500).json({ error: "Failed to fetch prayer times" });
  }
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
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
