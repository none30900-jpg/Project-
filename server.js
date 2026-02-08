 const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const fs = require("fs-extra");
const app = express();

app.use(cors());
app.use(bodyParser.json());

const DATA_FILE = "./data.json";

// إنشاء الملف إذا لم يكن موجود
if (!fs.existsSync(DATA_FILE)) {
  fs.writeJsonSync(DATA_FILE, { reports: [] });
}

// استقبال تقرير غياب
app.post("/api/report", async (req, res) => {
  const { studentName, className, dateFrom, dateTo, reason, details } = req.body;

  const data = await fs.readJson(DATA_FILE);
  const newReport = {
    id: Date.now(),
    studentName,
    className,
    dateFrom,
    dateTo,
    reason,
    details,
    status: "قيد المراجعة"
  };

  data.reports.push(newReport);
  await fs.writeJson(DATA_FILE, data, { spaces: 2 });

  res.json({ success: true, message: "✅ تم إرسال التقرير بنجاح" });
});

// عرض جميع التقارير
app.get("/api/reports", async (req, res) => {
  const data = await fs.readJson(DATA_FILE);
  res.json(data.reports);
});

// تحديث حالة التقرير
app.put("/api/report/:id", async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const data = await fs.readJson(DATA_FILE);

  const report = data.reports.find(r => r.id == id);
  if (report) {
    report.status = status;
    await fs.writeJson(DATA_FILE, data, { spaces: 2 });
    res.json({ success: true, message: "✅ تم تحديث الحالة" });
  } else {
    res.status(404).json({ success: false, message: "❌ التقرير غير موجود" });
  }
});

app.listen(3000, () => console.log("🚀 الخادم يعمل على http://localhost:3000"));
