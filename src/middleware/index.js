// Middleware index file - exports all middleware
import cors from "cors";
import express from "express";

// Re-export commonly used middleware
export { cors };
export { express };

// Custom middleware can be added here and exported
// Example:
// import validationMiddleware from "./validation.js";
// export { validationMiddleware };