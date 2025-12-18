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

const mockTranslations = {
    'fr': (text) => `[FR] ${text}`,
    'es': (text) => `[ES] ${text}`,
    'de': (text) => `[DE] ${text}`,
    'default': (text) => `[Unknown Lang] ${text}`
};

function translateText(call, callback) {
    const { text, target_language } = call.request;
    console.log(`Received translation request: "${text}" to ${target_language}`);

    // Simulate processing time
    // setTimeout(() => {
    let translated;
    if (mockTranslations[target_language]) {
        translated = mockTranslations[target_language](text);
    } else {
        translated = mockTranslations['default'](text);
    }
    callback(null, { translated_text: translated });
    // }, 100); // Optional: add delay to see async better
}

function main() {
    const server = new grpc.Server();
    server.addService(chatProto.TranslationService.service, { translateText: translateText });
    const address = '0.0.0.0:50051';
    server.bindAsync(address, grpc.ServerCredentials.createInsecure(), () => {
        console.log(`Translation Service running on ${address}`);
        server.start();
    });
}

main();
