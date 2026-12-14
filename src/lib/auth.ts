import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { APIError } from "better-auth/api";

const client = new MongoClient(process.env.MONGODB_URL as string);
const db = client.db(process.env.DB_NAME || "Rental_Platform_DB");

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
    
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },
  hooks: {
    before: async (ctx) => {
      const input = ctx as unknown as {
        password?: string;
        body?: { password?: string };
        request?: Request;
      };
      const url = input.request?.url ?? "";
      if (url.includes("/sign-up/email")) {
        const password = input.password ?? input.body?.password ?? "";
        const valid =
          password.length >= 6 &&
          /[A-Z]/.test(password) &&
          /[a-z]/.test(password) &&
          /[0-9]/.test(password);
        if (!valid) {
          throw new APIError("BAD_REQUEST", {
            message:
              "Password must be at least 6 characters and include at least one uppercase letter, one lowercase letter, and one number.",
          });
        }
      }
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
    github: {
      clientId: process.env.GITHUB_CLIENT_ID as string,
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
    },
  },
  database: mongodbAdapter(db, { client }),
  plugins: [jwt()],
  session: {
    cookieCache: { enabled: true, strategy: "jwt", maxAge: 7 * 24 * 3600 },
  },
  user: {
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "customer", input: true },
      phone: { type: "string", required: false, input: true },
      address: { type: "string", required: false, input: true },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Never allow public signup to create an admin; Google defaults to customer.
          const role = user.role === "owner" ? "owner" : "customer";
          return { data: { ...user, role } };
        },
      },
    },
  },
});
