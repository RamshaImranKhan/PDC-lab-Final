const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const PROTO_PATH = path.join(__dirname, '../../protos/chat.proto');
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true
});
const chatProto = grpc.loadPackageDefinition(packageDefinition).chat;

function processAudio(call, callback) {
    const { audio_data, target_language } = call.request;
    console.log(`Received audio processing request for language: ${target_language}. Size: ${audio_data.length} bytes`);

    // In a real app, this would process audio.
    // For this lab, we just return the same bytes or dummy bytes.
    // Let's simulating "processing" by reversing the bytes or just returning them.

    // For simplicity and performance comparison, we'll just echo it back 
    // effectively acting as a "processed" audio.
    // Or we could append a dummy header.

    callback(null, { audio_data: audio_data });
}

function main() {
    const server = new grpc.Server();
    server.addService(chatProto.AudioService.service, { processAudio: processAudio });
    const address = '0.0.0.0:50052';
    server.bindAsync(address, grpc.ServerCredentials.createInsecure(), () => {
        console.log(`Audio Service running on ${address}`);
        server.start();
    });
}

main();
