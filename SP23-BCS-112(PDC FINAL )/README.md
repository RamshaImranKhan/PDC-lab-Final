# Distributed Chat System (REST + gRPC)

## Prerequisites
- Node.js (v16+)
- npm

## Project Structure
- `gateway/`: API Gateway (REST -> gRPC)
- `services/translation/`: Translation Microservice (gRPC)
- `services/audio/`: Audio Processing Microservice (gRPC)
- `client/`: React Frontend
- `protos/`: Shared Protocol Buffers

## How to Run

### 1. Install Dependencies
Run these commands in separate terminals or sequentially:
```bash
cd gateway && npm install
cd ../services/translation && npm install
cd ../audio && npm install
cd ../../client && npm install
```

### 2. Start Backend Services
You need to run the microservices first, then the gateway. Open separate terminals for each:

**Translation Service:**
```bash
cd services/translation
node server.js
# Runs on localhost:50051
```

**Audio Service:**
```bash
cd services/audio
node server.js
# Runs on localhost:50052
```

**API Gateway:**
```bash
cd gateway
node server.js
# Runs on localhost:3000
```

### 3. Start Frontend Client
```bash
cd client
npm run dev
# Opens on localhost:5173
```

## Performance Testing
To run the automated performance comparison script:
```bash
cd gateway
node measure_performance.js
```

## Features
- **Text Translation**: Enter text, select language (FR, ES, DE), and click Send.
- **Audio Processing**: Upload an audio file.
- **Metrics**: The UI displays the latency breakdown (Client->Gateway vs Gateway->Service).
