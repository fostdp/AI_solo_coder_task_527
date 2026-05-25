const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

const DATA_FILE = path.join(__dirname, 'simulation-data.json');

function readData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('读取数据文件失败:', e);
  }
  return { records: [] };
}

function writeData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  } catch (e) {
    console.error('写入数据文件失败:', e);
  }
}

app.post('/api/record', (req, res) => {
  const { greenhouseGasConcentration, temperature, timestamp } = req.body;
  
  if (!greenhouseGasConcentration || !temperature) {
    return res.status(400).json({ error: '缺少必要参数' });
  }

  const data = readData();
  data.records.push({
    greenhouseGasConcentration,
    temperature,
    timestamp: timestamp || new Date().toISOString()
  });

  if (data.records.length > 100) {
    data.records = data.records.slice(-100);
  }

  writeData(data);
  res.json({ success: true, message: '记录已保存' });
});

app.get('/api/records', (req, res) => {
  const data = readData();
  res.json(data.records);
});

app.get('/api/records/latest', (req, res) => {
  const data = readData();
  const latest = data.records[data.records.length - 1] || null;
  res.json(latest);
});

app.delete('/api/records', (req, res) => {
  writeData({ records: [] });
  res.json({ success: true, message: '所有记录已清除' });
});

app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});
