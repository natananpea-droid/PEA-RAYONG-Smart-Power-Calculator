import express from "express";
import path from "path";
import dns from "dns";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Set default DNS resolution to IPv4 first to avoid slow localhost queries
dns.setDefaultResultOrder("ipv4first");

const PORT = 3000;

// Lazy initialization of GoogleGenAI client to avoid crash on startup if key is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      throw new Error("ระบบสแกนไม่สามารถใช้งานได้ในขณะนี้ เนื่องจากขาดคีย์สำหรับประมวลผล (GEMINI_API_KEY) กรุณาตั้งค่าใน Secrets");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();

  // Increase payload limit for base64 image uploads
  app.use(express.json({ limit: "20mb" }));
  app.use(express.urlencoded({ limit: "20mb", extended: true }));

  // API Endpoint: Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // API Endpoint: Analyze Appliance Image via Gemini 3.5-flash
  app.post("/api/analyze-appliance", async (req, res) => {
    try {
      const { image, mimeType } = req.body;

      if (!image || !mimeType) {
        return res.status(400).json({ error: "กรุณาส่งไฟล์รูปภาพและ MimeType ที่ถูกต้อง" });
      }

      const client = getGeminiClient();

      const imagePart = {
        inlineData: {
          mimeType: mimeType,
          data: image,
        },
      };

      const promptPart = {
        text: `Analyze this image of a home appliance/electronic device and extract details for calculating its electricity consumption in Thailand.
Please estimate realistic values for Thailand's climate and household usage. Give the output strictly formatted according to the responseSchema in Thai. 
Provide professional energy saving tips based on PEA guidelines (Provincial Electricity Authority).`,
      };

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: { parts: [imagePart, promptPart] },
        config: {
          systemInstruction: `You are an expert energy auditor and specialist at PEA (Provincial Electricity Authority) of Thailand. Your job is to identify home appliances from images, estimate their typical wattage (Watts), standard daily hours of use, and provide actionable Thai-language energy-saving advice. If the image is not a home appliance or is unclear, try to guess the most likely appliance or default to a common house appliance (like a general fan or light bulb) but indicate it gently in the brandAndModel.`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              applianceType: {
                type: Type.STRING,
                description: "English category name of the appliance (e.g. Air Conditioner, Refrigerator, Washing Machine, Television, Fan, Rice Cooker, Microwave, Water Heater, Computer, Electric Kettle).",
              },
              applianceNameTh: {
                type: Type.STRING,
                description: "Thai name of the appliance (e.g. เครื่องปรับอากาศ, ตู้เย็น, เครื่องซักผ้า, โทรทัศน์, พัดลม, หม้อหุงข้าว, ไมโครเวฟ, เครื่องทำน้ำอุ่น, คอมพิวเตอร์, กาต้มน้ำไฟฟ้า).",
              },
              brandAndModel: {
                type: Type.STRING,
                description: "Detected brand and model if visible, otherwise write descriptions like 'ไม่ระบุแบรนด์ (เครื่องใช้ไฟฟ้าทั่วไป)' or describe what is seen in Thai.",
              },
              estimatedWatts: {
                type: Type.INTEGER,
                description: "Average estimated electricity power consumption in Watts.",
              },
              wattsRange: {
                type: Type.STRING,
                description: "Estimated range of wattage (e.g., '1,200W - 1,800W' or '150W - 250W') in Thai.",
              },
              typicalDailyHours: {
                type: Type.NUMBER,
                description: "Typical or realistic standard daily runtime in hours for an average Thai household (e.g. 8 for AC, 24 for refrigerator, 3 for TV, 1 for microwave, 0.5 for iron).",
              },
              savingTips: {
                type: Type.ARRAY,
                items: {
                  type: Type.STRING,
                },
                description: "Array of exactly 3 practical and highly effective energy-saving tips in Thai language following PEA guidelines.",
              },
              confidence: {
                type: Type.INTEGER,
                description: "Confidence value from 0 to 100 on how certain you are of the detection.",
              },
            },
            required: [
              "applianceType",
              "applianceNameTh",
              "brandAndModel",
              "estimatedWatts",
              "wattsRange",
              "typicalDailyHours",
              "savingTips",
              "confidence",
            ],
          },
        },
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("AI ไม่คืนค่าผลลัพธ์ กรุณาลองใหม่อีกครั้ง");
      }

      const parsedResult = JSON.parse(responseText.trim());
      res.json(parsedResult);
    } catch (error: any) {
      console.error("Analysis Error:", error);
      res.status(500).json({
        error: error.message || "เกิดข้อผิดพลาดในการประมวลผลด้วย AI",
      });
    }
  });

  // Integrate Vite for dev mode and serve static assets in production mode
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[PEA Calculator API Server] Running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Startup Failure:", err);
  process.exit(1);
});
