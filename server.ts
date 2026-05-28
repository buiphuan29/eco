import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import fs from "fs";
import crypto from "crypto";

dotenv.config();

const DB_FILE = path.join(process.cwd(), "user_database.json");

// Load and Save Database utility
function loadDb() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ users: {} }, null, 2));
  }
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
  } catch (error) {
    console.error("Failed to parse local filesystem database, resetting file:", error);
    const emptyDb = { users: {} };
    fs.writeFileSync(DB_FILE, JSON.stringify(emptyDb, null, 2));
    return emptyDb;
  }
}

function saveDb(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Failed to write data onto JSON database file:", error);
  }
}

// Helpers for cryptographically secure hashing & salting
function generateSalt() {
  return crypto.randomBytes(16).toString("hex");
}

function hashPassword(password: string, salt: string) {
  return crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize lazily
  let aiClient: GoogleGenAI | null = null;
  function getAiClient() {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('GEMINI_API_KEY (Settings > Secrets) is missing on server.');
      }
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
    return aiClient;
  }

  // --- PERSISTENT USER AUTHENTICATION ENDPOINTS ---

  // 1. SIGN UP (Đăng ký tài khoản thế giới mới)
  app.post("/api/auth/register", (req, res) => {
    try {
      const { username, email, password, securityQuestion, securityAnswer } = req.body;

      if (!username || !email || !password || !securityQuestion || !securityAnswer) {
        return res.status(400).json({ error: "Vui lòng nhập đầy đủ tất cả các trường thông tin yêu cầu!" });
      }

      // Validations
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ error: "Định dạng hòm thư Email không hợp lệ!" });
      }

      if (username.length < 3 || username.length > 20) {
        return res.status(400).json({ error: "Tên đăng nhập phải dài từ 3 đến 20 ký tự!" });
      }

      if (password.length < 6) {
        return res.status(400).json({ error: "Mật khẩu bảo mật phải có độ dài tối thiểu 6 ký tự!" });
      }

      const dbObj = loadDb();
      const lowercaseEmail = email.toLowerCase().trim();

      // Check duplicate email or username
      const emailExists = Object.values(dbObj.users).some(
        (u: any) => u.email.toLowerCase() === lowercaseEmail
      );
      if (emailExists) {
        return res.status(400).json({ error: "Địa chỉ Email này đã có người đăng ký trong cơ sở dữ liệu!" });
      }

      const usernameExists = Object.values(dbObj.users).some(
        (u: any) => u.username.toLowerCase() === username.toLowerCase().trim()
      );
      if (usernameExists) {
        return res.status(400).json({ error: "Tên người dùng này đã được sử dụng bởi chiến binh khác!" });
      }

      // Generate salt and hash security password
      const userSalt = generateSalt();
      const userHash = hashPassword(password, userSalt);

      // Generate salt and hash security question answer
      const answerSalt = generateSalt();
      const answerHash = hashPassword(securityAnswer.toLowerCase().trim(), answerSalt);

      // Create new user profile inside filesystem list
      const userId = crypto.randomUUID();
      dbObj.users[userId] = {
        id: userId,
        username: username.trim(),
        email: lowercaseEmail,
        salt: userSalt,
        hash: userHash,
        securityQuestion: securityQuestion.trim(),
        securityAnswerSalt: answerSalt,
        securityAnswerHash: answerHash,
        twoFactorEnabled: false,
        twoFactorPin: "",
        createdAt: new Date().toISOString(),
        saveState: null,
      };

      saveDb(dbObj);

      res.status(201).json({
        message: "Tạo tài khoản cứu trợ Eco-Survival thành công!",
        userId,
      });
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ error: "Lỗi hệ thống trong lúc khởi tạo hồ sơ người dùng." });
    }
  });

  // 2. SIGN IN (Đăng nhập thám hiểm)
  app.post("/api/auth/login", (req, res) => {
    try {
      const { emailOrUsername, password, twoFactorCode } = req.body;

      if (!emailOrUsername || !password) {
        return res.status(400).json({ error: "Vui lòng nhập đầy đủ thông tin đăng nhập!" });
      }

      const dbObj = loadDb();
      const identifier = emailOrUsername.toLowerCase().trim();

      // Search user by email or username
      const foundUserEntry = Object.entries(dbObj.users).find(([_, u]: [string, any]) => {
        return (
          u.email.toLowerCase() === identifier ||
          u.username.toLowerCase() === identifier
        );
      });

      if (!foundUserEntry) {
        // Obfuscate the error matching step 2 specification
        return res.status(401).json({ error: "Tài khoản hoặc mật khẩu không chính xác!" });
      }

      const [userId, userDetails]: [string, any] = foundUserEntry;

      // Verify Password Hash
      const calculatedHash = hashPassword(password, userDetails.salt);
      if (calculatedHash !== userDetails.hash) {
        return res.status(401).json({ error: "Tài khoản hoặc mật khẩu không chính xác!" });
      }

      // Check 2FA Pin if enabled
      if (userDetails.twoFactorEnabled) {
        if (!twoFactorCode) {
          return res.status(402).json({
            twoFactorRequired: true,
            error: "Yêu cầu mã PIN Xác thực 2 lớp (2FA) bảo mật!",
          });
        }
        if (twoFactorCode !== userDetails.twoFactorPin) {
          return res.status(401).json({ error: "Mã PIN xác thực 2 lớp (2FA) không chính xác!" });
        }
      }

      // Generate secure session token
      const sessionToken = crypto.randomBytes(32).toString("hex");

      // We attach sessionToken to an active sessions registry inside the DB or mock memory
      if (!dbObj.sessions) {
        dbObj.sessions = {};
      }
      dbObj.sessions[sessionToken] = userId;
      saveDb(dbObj);

      res.json({
        message: "Đăng nhập trạm viễn thông Eco-HQ thành công!",
        token: sessionToken,
        user: {
          id: userId,
          username: userDetails.username,
          email: userDetails.email,
          twoFactorEnabled: userDetails.twoFactorEnabled,
          createdAt: userDetails.createdAt,
          hasCloudSave: !!userDetails.saveState,
        },
      });
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ error: "Lỗi kết nối bộ nạp thông tin đăng nhập." });
    }
  });

  // 3. SECURE VERIFICATION FOR TOKEN (Lấy thông tin tài khoản hiện tại)
  app.post("/api/auth/profile", (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Không tìm thấy token phiên xác thực!" });
      }

      const token = authHeader.substring(7);
      const dbObj = loadDb();

      const userId = dbObj.sessions?.[token];
      if (!userId || !dbObj.users[userId]) {
        return res.status(401).json({ error: "Phiên đăng nhập đã hết hạn hoặc không tồn tại!" });
      }

      const uDetails = dbObj.users[userId];
      res.json({
        user: {
          id: userId,
          username: uDetails.username,
          email: uDetails.email,
          twoFactorEnabled: uDetails.twoFactorEnabled,
          createdAt: uDetails.createdAt,
          hasCloudSave: !!uDetails.saveState,
        },
      });
    } catch (err) {
      res.status(500).json({ error: "Hệ thống xác nhận phiên tải có lỗi xảy ra." });
    }
  });

  // 4. FORGOT PASSWORD (Quên mật khẩu & Trả lời câu hỏi thám hiểm)
  app.post("/api/auth/forgot-password", (req, res) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ error: "Vui lòng cung cấp hòm thư Email đăng ký!" });
      }

      const dbObj = loadDb();
      const lowercaseEmail = email.toLowerCase().trim();

      const foundUser: any = Object.values(dbObj.users).find(
        (u: any) => u.email.toLowerCase() === lowercaseEmail
      );

      if (!foundUser) {
        return res.status(404).json({ error: "Không tìm thấy tài khoản tương ứng với Email đã nhập!" });
      }

      res.json({
        securityQuestion: foundUser.securityQuestion,
      });
    } catch (err) {
      res.status(500).json({ error: "Không thể dò cứu trạm bảo mật." });
    }
  });

  // 5. RESET PASSWORD WITH ANSWER (Khôi phục mật khẩu thông qua câu hỏi)
  app.post("/api/auth/reset-password", (req, res) => {
    try {
      const { email, answer, newPassword } = req.body;
      if (!email || !answer || !newPassword) {
        return res.status(400).json({ error: "Vui lòng nhập toàn bộ đáp án và mật khẩu thay thế!" });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ error: "Mật khẩu bảo mật phải có độ dài tối thiểu 6 ký tự!" });
      }

      const dbObj = loadDb();
      const lowercaseEmail = email.toLowerCase().trim();

      const userEntry = Object.entries(dbObj.users).find(
        ([_, u]: [string, any]) => u.email.toLowerCase() === lowercaseEmail
      );

      if (!userEntry) {
        return res.status(404).json({ error: "Không tìm thấy hồ sơ người chơi!" });
      }

      const [userId, userDetails]: [string, any] = userEntry;

      // Verify Answer Hash
      const calculatedAnswerHash = hashPassword(
        answer.toLowerCase().trim(),
        userDetails.securityAnswerSalt
      );

      if (calculatedAnswerHash !== userDetails.securityAnswerHash) {
        return res.status(400).json({ error: "Câu trả lời bảo vệ khẩn cấp không chính xác!" });
      }

      // Perfect! Update password
      const newSalt = generateSalt();
      userDetails.salt = newSalt;
      userDetails.hash = hashPassword(newPassword, newSalt);

      dbObj.users[userId] = userDetails;
      saveDb(dbObj);

      res.json({ message: "Mật khẩu của bạn đã được hiệu chỉnh nạp lại thành công! Hãy thử đăng nhập." });
    } catch (err) {
      res.status(500).json({ error: "Gặp lỗi nạp lại mật khẩu khẩn cấp." });
    }
  });

  // 6. TOGGLE 2FA SECURITY (Bật/Tắt bảo mật 2 lớp quân sự)
  app.post("/api/auth/toggle-2fa", (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Thiếu quyền xác nhận phiên giao lưu!" });
      }

      const token = authHeader.substring(7);
      const dbObj = loadDb();
      const userId = dbObj.sessions?.[token];

      if (!userId || !dbObj.users[userId]) {
        return res.status(401).json({ error: "Phiên đăng nhập không chính xác." });
      }

      const { enable, pin } = req.body;
      const uDetails = dbObj.users[userId];

      if (enable) {
        if (!pin || pin.length < 4 || pin.length > 6) {
          return res.status(400).json({ error: "Mã PIN 2FA quân sự phải có độ dài từ 4 đến 6 chữ số!" });
        }
        uDetails.twoFactorEnabled = true;
        uDetails.twoFactorPin = pin;
      } else {
        uDetails.twoFactorEnabled = false;
        uDetails.twoFactorPin = "";
      }

      dbObj.users[userId] = uDetails;
      saveDb(dbObj);

      res.json({
        message: enable ? "Đã kích hoạt Chốt truyền vô tuyến khóa 2FA thành công!" : "Đã gỡ khóa 2fa bảo mật.",
        twoFactorEnabled: uDetails.twoFactorEnabled,
      });
    } catch (err) {
      res.status(500).json({ error: "Lỗi cài đặt rào chắn hai lớp." });
    }
  });

  // 7. SAVE GAME STATE TO CLOUD (Đồng bộ lên mây - Sao lưu dữ liệu)
  app.post("/api/auth/save", (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Yêu cầu quyền đăng nhập trước khi đồng bộ!" });
      }

      const token = authHeader.substring(7);
      const dbObj = loadDb();
      const userId = dbObj.sessions?.[token];

      if (!userId || !dbObj.users[userId]) {
        return res.status(401).json({ error: "Không tìm thấy phiên người dùng hợp lệ." });
      }

      const { gameState } = req.body;
      if (!gameState) {
        return res.status(400).json({ error: "Dữ liệu trạng thái bản lưu trống rỗng!" });
      }

      // Save into DB
      dbObj.users[userId].saveState = gameState;
      saveDb(dbObj);

      res.json({
        message: "Hệ thống Eco-Survive hoàn tất Đồng bộ mây (Cloud Save) của bạn!",
        savedAt: new Date().toLocaleTimeString("vi-VN"),
      });
    } catch (err) {
      res.status(500).json({ error: "Sụt lún đường truyền lưu mây." });
    }
  });

  // 8. LOAD GAME STATE FROM CLOUD (Phục hồi dữ liệu từ đám mây)
  app.get("/api/auth/load", (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Bạn chưa đăng nhập đầu mạng!" });
      }

      const token = authHeader.substring(7);
      const dbObj = loadDb();
      const userId = dbObj.sessions?.[token];

      if (!userId || !dbObj.users[userId]) {
        return res.status(401).json({ error: "Không nhận dạng được tài khoản chiến hữu." });
      }

      const saveState = dbObj.users[userId].saveState;
      if (!saveState) {
        return res.status(404).json({ error: "Trạm Trung tâm báo cáo: Không tìm thấy bản lưu mây nào cho survivor này!" });
      }

      res.json({
        saveState,
        message: "Bản sao phục lưu mây nạp thành thực!",
      });
    } catch (err) {
      res.status(500).json({ error: "Lỗi kéo và truyền bản lưu mây." });
    }
  });

  // --- END AUTHENTICATION ENDPOINTS ---

  // API Route for Survival Oracle
  app.post("/api/oracle", async (req, res) => {
    try {
      const { message, stats, inventory, daysSurvived } = req.body;
      const client = getAiClient();

      const systemInstruction = `
        You are "Eco-HQ Central Emergency System" (Trạm Sóng Khẩn Cấp Eco-HQ), an AI entity broadcasting from deep within a sealed military underground bunker inside the cursed valley.
        The survivor is currently on Day ${daysSurvived || 1} of survival.
        Survivor Status: Health: ${stats?.health || 100}%, Hunger: ${stats?.hunger || 100}%, Hydration: ${stats?.hydration || 100}%, Energy: ${stats?.energy || 100}%, Sanity: ${stats?.sanity || 100}%. Level ${stats?.level || 1}.
        Survivor's Inventory contains: ${JSON.stringify(inventory || [])}.
        
        Respond in Vietnamese. Your tone must be highly immersive, slightly static-sounding but supportive and survival-minded. Give them highly practical tips based on their current status and materials. Keep your response very concise (under 120 words). Never use bullet points, numbered lists, or headers. Write in a single aesthetic paragraph.
      `;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: message,
        config: {
          systemInstruction,
          temperature: 0.85,
        },
      });

      res.json({ text: response.text });
    } catch (e: any) {
      console.error(e);
      res.status(500).json({ error: e.message || 'Error querying Gemini Oracle' });
    }
  });

  // Serve Vite assets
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
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();

