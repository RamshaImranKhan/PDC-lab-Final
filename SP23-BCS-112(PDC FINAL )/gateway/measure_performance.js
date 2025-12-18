const axios = require('axios');
const fs = require('fs');
const path = require('path');
const FormData = require('form-data');

const GATEWAY_URL = 'http://localhost:3000';

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function measureTextPerformance() {
    console.log('--- Measuring Text Performance ---');
    try {
        const start = performance.now();
        const response = await axios.post(`${GATEWAY_URL}/api/translate`, {
            text: "Hello World, this is a test message for distributed systems lab.",
            targetLang: "fr"
        });
        const end = performance.now();

        console.log('Text Response:', response.data);
        console.log(`Client -> Gateway (REST) Total Time: ${(end - start).toFixed(3)} ms`);
        console.log(`Gateway -> gRPC Service Time: ${response.data.performance.durationMs} ms`);
        console.log(`Payload Size: ${JSON.stringify(response.data).length} bytes`);
    } catch (error) {
        console.error('Text Performance Error:', error.message);
    }
}

async function measureAudioPerformance() {
    console.log('\n--- Measuring Audio Performance ---');
    // Create a dummy audio file (1MB)
    const dummyAudioPath = path.join(__dirname, 'dummy_audio.bin');
    const buffer = Buffer.alloc(1024 * 1024); // 1MB
    fs.writeFileSync(dummyAudioPath, buffer);

    const formData = new FormData();
    formData.append('audio', fs.createReadStream(dummyAudioPath));
    formData.append('targetLang', 'es');

    try {
        const start = performance.now();
        const response = await axios.post(`${GATEWAY_URL}/api/audio`, formData, {
            headers: { ...formData.getHeaders() },
            maxContentLength: Infinity,
            maxBodyLength: Infinity
        });
        const end = performance.now();

        console.log('Audio Response Message:', response.data.message);
        console.log(`Client -> Gateway (REST) Total Time for 1MB: ${(end - start).toFixed(3)} ms`);
        console.log(`Gateway -> gRPC Service Time: ${response.data.performance.durationMs} ms`);
        // Cleanup
        fs.unlinkSync(dummyAudioPath);
    } catch (error) {
        console.error('Audio Performance Error:', error.message);
    }
}

async function run() {
    console.log('Starting Performance Tests...');
    // Warmup
    await sleep(1000);
    await measureTextPerformance();
    await measureAudioPerformance();
}

run();
