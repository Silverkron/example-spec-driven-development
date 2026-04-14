/**
 * Taskly API Server — entry point.
 *
 * NOTE: This repository is educational. There is no package.json or tsconfig.json.
 * The code demonstrates SDD implementation patterns, not a production build setup.
 * To run this in a real project, you would add Express as a dependency and configure
 * TypeScript compilation with `"strict": true` and `"module": "NodeNext"`.
 *
 * This file's only responsibilities:
 *   1. Create the Express app and apply middleware
 *   2. Mount route modules
 *   3. Register global error handling
 *   4. Start the HTTP listener
 *
 * Constitution: "No logic in server.ts"
 */

import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { TaskService, AppError } from './services/taskService.js';
import { createTaskRouter } from './routes/tasks.js';

const app = express();

// Parse JSON request bodies — required for POST and PATCH handlers
app.use(express.json());

// Instantiate the service and mount the task router
// The service is created here and injected into the router factory.
// Constitution: "Dependency injection over global state."
const taskService = new TaskService();
app.use('/tasks', createTaskRouter(taskService));

/**
 * Global error-handling middleware.
 *
 * Constitution: "Routes must not leak internal errors to clients."
 * AppError instances are serialized as structured JSON responses.
 * Any non-AppError (unexpected exceptions) becomes a generic 500.
 */
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  // Unexpected error — do not expose internal details to the client
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT ?? '3000';

app.listen(Number(PORT), () => {
  console.log(`Taskly API listening on http://localhost:${PORT}`);
});

export { app };
