import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import nodemailer from "nodemailer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Contact Form Email Route
  app.post("/api/contact", async (req, res) => {
    const { name, email, subject, message } = req.body;

    // Check for required environment variables
    const GMAIL_USER = process.env.GMAIL_USER;
    const GMAIL_PASS = process.env.GMAIL_PASS;

    if (!GMAIL_USER || !GMAIL_PASS) {
      console.log("DEBUG: GMAIL_USER present:", !!GMAIL_USER);
      console.log("DEBUG: GMAIL_PASS present:", !!GMAIL_PASS);
      return res.status(400).json({ 
        message: "Email configuration missing. Please add GMAIL_USER and GMAIL_PASS (App Password) in Settings.",
        success: false,
        configMissing: true
      });
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: GMAIL_USER,
        pass: GMAIL_PASS, // Use an App Password here
      },
    });

    const mailOptions = {
      from: `"${name}" <${email}>`,
      to: GMAIL_USER,
      subject: `New Portfolio Message: ${subject}`,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      html: `
        <div style="font-family: sans-serif; padding: 20px; color: #1a1a1a;">
          <h2 style="color: #6366f1;">New Message from Portfolio</h2>
          <p><strong>From:</strong> ${name} (<a href="mailto:${email}">${email}</a>)</p>
          <p><strong>Subject:</strong> ${subject}</p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
          <div style="background: #f9fafb; padding: 15px; border-radius: 8px;">
            <p style="white-space: pre-wrap;">${message}</p>
          </div>
        </div>
      `,
    };

    try {
      await transporter.sendMail(mailOptions);
      res.status(200).json({ message: "Email sent successfully!", success: true });
    } catch (error: any) {
      console.error("Email send failed:", error);
      let friendlyMessage = "Failed to send email. Check your Gmail password.";
      
      if (error.message?.includes('535-5.7.8') || error.message?.includes('Invalid login')) {
        friendlyMessage = "Gmail rejected the login. Please use an 'App Password' from Google, not your regular password.";
      }

      res.status(500).json({ 
        message: friendlyMessage, 
        error: String(error),
        authError: error.message?.includes('535') || error.message?.includes('login')
      });
    }
  });

  // Example for payment gateway (Stripe would be initialized here)
  app.post("/api/create-payment-intent", async (req, res) => {
     // Placeholder for real Stripe integration
     res.json({ clientSecret: "mock_secret" });
  });

  // Gemini AI Routes
  app.post("/api/ai/generate", async (req, res) => {
    const { prompt, systemInstruction, model: modelName = "gemini-1.5-flash" } = req.body;
    
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "GEMINI_API_KEY is not configured on the server." });
    }

    try {
      const { GoogleGenerativeAI } = await import("@google/generative-ai");
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ 
        model: modelName,
        systemInstruction: systemInstruction 
      });

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      res.json({ text });
    } catch (error: any) {
      console.error("Gemini Server Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate content" });
    }
  });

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
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
