import express from 'express';
import { globalErrorHandler } from './middleware/globalErrorHandler.js';
import { ENV } from './utils/env.js';
import userRouter from './routes/user.routes.js';
import sellerRouter from './routes/seller.routes.js';
import { apiLimiter } from './middleware/ratelimit.js';

const app = express();

app.use(apiLimiter);
app.use(express.json());
app.use(express.urlencoded({extended: true}));

app.use("/api/v1/user", userRouter)
app.use("/api/v1/seller", sellerRouter)

app.use(globalErrorHandler);

app.listen(ENV.PORT, () => {
    console.log("server running on:", ENV.PORT);
})