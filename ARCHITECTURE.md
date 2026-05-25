# Scalability Plan: Solving 100x Load

If the call volume increased by 100x from the MVP stage, the existing monolith MVC architecture would experience bottlenecks regarding Database I/O, Node.js event loop saturation from HTTP Webhooks, and potential memory bloat.

To address a 100x footprint, I would introduce the following changes:

### 1. Ingestion Layer decoupling (API Gateway + Event Broker)
Instead of processing calls synchronously via `CallsService` in the matching REST controller, the backend should merely *ACK (Acknowledge)* the payload and push it directly into a Kafka topic, Amazon SQS queue, or a Redis Stream. 
- **Benefit:** Instant payload ingestion. The API will never go down due to processing backpressure.

### 2. Idempotency at the Edge
For high-scale systems, idempotency should not purely rely on dropping a MongoDB Unique Index constraint (which can exhaust DB connections on frequent duplicates). 
- I would use Redis `SETNX` (Set if Not eXists) at the Webhook controller. If the `callId` is already cached in Redis, we drop/return immediately.

### 3. Worker Microservices (Implemented)
The summarization AI generation and the SMS generation are handled by disconnected background workers using **BullMQ** and **Redis**.
- **Benefit:** This allows the API to return a fast response (200 OK) as soon as the call record is saved. The heavy lifting happens asynchronously.
- **Scaling Workers:** We can scale the `CallsProcessor` pods independently. If the queue builds up, we simply spin up more worker instances.

### 4. Database Scaling
- Use MongoDB replica sets allowing read replicas for the `GET /calls` endpoint so it does not interfere with the heavy write throughput of the `POST` webhooks.
- Create time-series partitions or move older call data into cold storage (S3) if data retains long-term value.

### 5. Enhanced Reliability and Observability
- **Dead Letter Queues (DLQ):** Failed jobs (e.g., due to AI service downtime) should be moved to a DLQ for automatic retries or manual inspection.
- **Monitoring:** Implement Prometheus/Grafana metrics for queue length, job processing time, and failure rates.
- **Tracing:** Use OpenTelemetry to trace a request from the Webhook entry point through the Queue to the final SMS notification.

### 6. Architectural Evolution (Service Mesh & Events)
- For 100x load, consider moving from a monolith to a microservices architecture where the Webhook Receiver, Summary Worker, and Notification Worker are separate deployments.
- Use a robust Event Bus like **RabbitMQ** or **Kafka** if the complexity grows beyond simple task queuing.
- Implement **Circuit Breakers** on external calls (like SMS or AI APIs) to prevent cascading failures.
