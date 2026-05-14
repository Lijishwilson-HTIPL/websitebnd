import express from "express";
import { getJobRoles } from "../controllers/jobRolesController.js";

const router = express.Router();

router.get("/job-roles", getJobRoles);

export default router;
