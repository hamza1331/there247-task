# There247 Webhook Task Implementation

This is a production-ready NestJS (TypeScript + Node.js) backend service that processes incoming call events via webhooks. It features an asynchronous, queue-based architecture for handling heavy tasks like AI summarization and SMS notifications, ensuring 100x scalability.

## 🚀 Quick Start (Local Development)

### 1. Requirements
- Docker Desktop
- Node.js v20+

### 2. Run Everything (Docker Compose)
The easiest way to run the entire system (App, MongoDB, and Redis) is using Docker:
```bash
docker-compose up --build
```
The application will be available at `http://localhost:3000`.

### 3. Manual Setup (Non-Docker)
If you prefer running services individually:
1. **Start Infrastructure:** `docker-compose up -d mongodb redis`
2. **Install Dependencies:** `npm install`
3. **Start App:** `npm run dev` (Alias for `npm run start:dev`)

---

## 🧪 Testing and Verification

### 1. Automated Tests
Run the comprehensive test suite (Unit and Integration):
```bash
npm run test
```

### 2. Manual Verification (CURL)
**Step 1: Send a Webhook event**
```bash
curl -X POST http://localhost:3000/calls/webhook \
  -H "Content-Type: application/json" \
  -d '{
    "callId": "call-1",
    "from": "+123456789",
    "to": "+987654321",
    "status": "completed",
    "payload": { "topic": "billing" }
  }'
```

**Step 2: Check processing status**
Wait a few seconds for the worker to process the job, then:
```bash
curl http://localhost:3000/calls
```

**Step 3: Test Idempotency and Deduplication**
Run the same `curl` command from Step 1 again. The system will recognize the duplicate `callId` and return:
```json
{"success":true,"message":"Call already processed","duplicate":true}
```

---

## ☁️ Deployment: AWS ECS (Fargate)

To deploy this solution to AWS ECS with high availability, follow these guidelines:

### 1. Containerization & ECR
- Build the production image: `docker build -t there247-app .`
- Push the image to **AWS Elastic Container Registry (ECR)**.

### 2. Infrastructure Layer
- **Database:** Use **Amazon DocumentDB** (MongoDB compatible) instead of a self-hosted Mongo container.
- **Queue/Cache:** Use **Amazon ElastiCache for Redis** for high-performance job queuing.
- **Load Balancer:** Use an **Application Load Balancer (ALB)** to route traffic to the ECS tasks.

### 3. ECS Configuration
- **Task Definition:** Define environment variables (`MONGODB_URI`, `REDIS_HOST`) and resource limits (CPU/Memory).
- **Service Auto-Scaling:**
  - Scale the `web` tasks based on Request Count.
  - Scale the `worker` tasks (both can run in the same container or split) based on Redis Queue depth.
- **Fargate:** Use Fargate for serverless container execution to reduce operational overhead.

---

## 📖 Further Documentation
- **[ARCHITECTURE.md](ARCHITECTURE.md):** Detailed scaling plan for 100x load.
- **[Implementation Plan](file:///Users/hamzaali/.gemini/antigravity/brain/f106d73f-400a-48b3-b286-474f305d0fc9/implementation_plan.md):** Technical design decisions.
- **[Walkthrough](file:///Users/hamzaali/.gemini/antigravity/brain/f106d73f-400a-48b3-b286-474f305d0fc9/walkthrough.md):** Cumulative summary of features implemented.

## Time Evaluation
**Estimated Time Spent:** Approx. 2 hours.
