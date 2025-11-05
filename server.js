const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

const app = express();
const port = 3000;

// 配置 Multer 用于文件上传
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage });

// 提供静态资源，如前端页面
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(uploadsDir));

// 允许解析 JSON 请求体（用于删除文件）
app.use(express.json());

/**
 * 上传报纸底板
 * 前端通过 FormData 提交 background 字段的文件
 */
app.post('/upload-background', upload.single('background'), (req, res) => {
    res.send({ filePath: `/uploads/${req.file.filename}` });
});

/**
 * 上传合成后的图片（报纸底板 + 用户照片）
 * 前端将生成的图片 blob 作为 photo 字段提交
 */
app.post('/upload-photo', upload.single('photo'), (req, res) => {
    res.send({ filePath: `/uploads/${req.file.filename}` });
});

/**
 * 删除文件
 * 接收请求体中的 filePath，并尝试删除对应文件
 */
app.delete('/delete-file', (req, res) => {
    const filePath = req.body.filePath;
    // 安全校验，确保删除路径位于 uploads 目录中
    if (!filePath || !filePath.startsWith('/uploads/')) {
        return res.status(400).send('无效的文件路径');
    }
    const absolutePath = path.join(__dirname, filePath);
    fs.unlink(absolutePath, (err) => {
        if (err) {
            return res.status(500).send('文件删除失败');
        }
        res.send('文件删除成功');
    });
});

// 启动服务
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});