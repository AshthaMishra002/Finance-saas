// import {z} from "zod";

import { Hono } from 'hono'
import { handle } from 'hono/vercel'
// import { zValidator } from "@hono/zod-validator";
// import {  getAuth } from '@hono/clerk-auth';
import  accounts  from "./accounts";
import  categories  from "./categories";
import transactions from "./transactions"
import summary from "./summary";
import settings from "./settings";

export const runtime = 'edge'

const app = new Hono().basePath('/api')

.route("/accounts",accounts )
.route("/categories", categories)
.route("/transactions", transactions)
.route("/summary", summary)
.route("/settings", settings);


 

export const GET = handle(app)
export const POST = handle(app)
export const PATCH = handle(app)
export const DELETE = handle(app)



export type AppType = typeof app;