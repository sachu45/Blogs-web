import { Router } from "express";
import { adminRouter } from "./admin.routes.js";
import { authRouter } from "./auth.routes.js";
import { healthRouter } from "./health.routes.js";
import { postRouter } from "./post.routes.js";
import { productRouter } from "./product.routes.js";
import { userRouter } from "./user.routes.js";

export const apiRouter = Router();
apiRouter.use("/health", healthRouter);
apiRouter.use("/auth", authRouter);
apiRouter.use("/posts", postRouter);
apiRouter.use("/products", productRouter);
apiRouter.use("/users", userRouter);
apiRouter.use("/admin", adminRouter);