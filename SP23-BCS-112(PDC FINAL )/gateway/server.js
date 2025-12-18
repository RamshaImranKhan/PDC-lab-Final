const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const multer = require('multer');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const app = express();
const upload = multer({ limits: { fileSize: 50 * 1024 * 1024 } }); // 50MB limit

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

const PROTO_PATH = path.join(__dirname, '../protos/chat.proto');
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true
});
const chatProto = grpc.loadPackageDefinition(packageDefinition).chat;

// gRPC Clients
const translationClient = new chatProto.TranslationService('localhost:50051', grpc.credentials.createInsecure());
const audioClient = new chatProto.AudioService('localhost:50052', grpc.credentials.createInsecure());

// Helper for timing
const measureTime = (label, start) => {
    const end = process.hrtime(start);
    const timeInMs = (end[0] * 1000 + end[1] / 1e6).toFixed(3);
    console.log(`[${label}] took ${timeInMs} ms`);
    return timeInMs;
};

// REST APIs
app.post('/api/translate', (req, res) => {
    const { text, targetLang } = req.body;
    const start = process.hrtime();

    console.log(`[REST] Received translation request: ${text} -> ${targetLang}`);

    translationClient.TranslateText({ text: text, target_language: targetLang }, (err, response) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: err.message });
        }
        const duration = measureTime('gRPC Translation', start);
        res.json({
            translatedText: response.translated_text,
            originalText: text,
            targetLang: targetLang,
            performance: {
                grpc_latency_ms: duration,
                payload_size_bytes: JSON.stringify(req.body).length // Approx
            }
        });
    });
});

app.post('/api/audio', upload.single('audio'), (req, res) => {
    if (!req.file) {
        return res.status(400).send('No audio file uploaded.');
    }

    const targetLang = req.body.targetLang || 'en';
    const audioBuffer = req.file.buffer;
    const start = process.hrtime();

    console.log(`[REST] Received audio request. Size: ${audioBuffer.length} bytes. Target: ${targetLang}`);

    audioClient.ProcessAudio({ audio_data: audioBuffer, target_language: targetLang }, (err, response) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: err.message });
        }
        const duration = measureTime('gRPC Audio', start);

        // Return mostly metadata + same audio base64 for playback
        res.json({
            message: 'Audio processed',
            processedAudioBase64: response.audio_data.toString('base64'),
            performance: {
                grpc_latency_ms: duration,
                payload_size_bytes: audioBuffer.length
            }
        });
    });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`API Gateway is running on port ${PORT}`);
});
