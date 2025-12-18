import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
    const [text, setText] = useState('');
    const [targetLang, setTargetLang] = useState('fr');
    const [translatedText, setTranslatedText] = useState('');
    const [textMetrics, setTextMetrics] = useState(null);

    const [audioFile, setAudioFile] = useState(null);
    const [audioMetrics, setAudioMetrics] = useState(null);

    const handleTranslate = async () => {
        try {
            const start = performance.now();
            const response = await axios.post('http://localhost:3000/api/translate', {
                text,
                targetLang
            });
            const end = performance.now();

            setTranslatedText(response.data.translatedText);
            setTextMetrics({
                clientLatency: (end - start).toFixed(2),
                gatewayLatency: response.data.performance.grpc_latency_ms
            });
        } catch (error) {
            console.error("Translation error", error);
            alert("Error translating. Ensure Gateway is running.");
        }
    };

    const handleAudioUpload = async () => {
        if (!audioFile) return;
        const formData = new FormData();
        formData.append('audio', audioFile);
        formData.append('targetLang', targetLang);

        try {
            const start = performance.now();
            const response = await axios.post('http://localhost:3000/api/audio', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            const end = performance.now();

            setAudioMetrics({
                clientLatency: (end - start).toFixed(2),
                gatewayLatency: response.data.performance.grpc_latency_ms,,
                msg: response.data.message
            });
        } catch (error) {
            console.error("Audio error", error);
            alert("Error uploading audio. Ensure Gateway is running.");
        }
    };

    return (
        <div className="App">
            <h1>Distributed Chat System</h1>

            <div className="section">
                <h2>Text Translation</h2>
                <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Enter text"
                />
                <select value={targetLang} onChange={(e) => setTargetLang(e.target.value)}>
                    <option value="fr">French</option>
                    <option value="es">Spanish</option>
                    <option value="de">German</option>
                </select>
                <button onClick={handleTranslate}>Send</button>

                {translatedText && (
                    <div className="result">
                        <p><strong>Translated:</strong> {translatedText}</p>
                        {textMetrics && (
                            <div className="metrics">
                                <p>Client -&gt; Gateway (REST) Latency: {textMetrics.clientLatency} ms</p>
                                <p>Gateway -&gt; Service (gRPC) Latency: {textMetrics.gatewayLatency} ms</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="section">
                <h2>Audio Processing</h2>
                <input type="file" onChange={(e) => setAudioFile(e.target.files[0])} />
                <button onClick={handleAudioUpload}>Send Audio</button>

                {audioMetrics && (
                    <div className="result">
                        <p>{audioMetrics.msg}</p>
                        <div className="metrics">
                            <p>Client -&gt; Gateway (REST) Latency: {audioMetrics.clientLatency} ms</p>
                            <p>Gateway -&gt; Service (gRPC) Latency: {audioMetrics.gatewayLatency} ms</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default App;
