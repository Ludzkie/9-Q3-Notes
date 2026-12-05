// convex/auth.ts
"use node";

import { action, internalMutation, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import bcrypt from "bcryptjs";

export const getUserByUsername = internalQuery({
  args: { username: v.string() },
  handler: async (ctx, args) => {
    const normalized = args.username.trim().toLowerCase();
    return await ctx.db
      .query("users")
      .withIndex("by_username", (q) => q.eq("username", normalized))
      .unique();
  },
});

export const createUser = internalMutation({
  args: {
    username: v.string(),
    passwordHash: v.string(),
    createdAt: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("users", args);
  },
});

export const signUp = action({
  args: {
    username: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const normalized = args.username.trim().toLowerCase();

    if (normalized.length < 3) {
      throw new Error("Username must be at least 3 characters.");
    }
    if (args.password.length < 6) {
      throw new Error("Password must be at least 6 characters.");
    }

    const existing = await ctx.runQuery(internal.auth.getUserByUsername, {
      username: normalized,
    });
    if (existing) {
      throw new Error("That username is already taken.");
    }

    const passwordHash = await bcrypt.hash(args.password, 10);
    await ctx.runMutation(internal.auth.createUser, {
      username: normalized,
      passwordHash,
      createdAt: Date.now(),
    });

    return { ok: true, username: normalized };
  },
});

export const logIn = action({
  args: {
    username: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const normalized = args.username.trim().toLowerCase();
    const user = await ctx.runQuery(internal.auth.getUserByUsername, {
      username: normalized,
    });

    if (!user) {
      throw new Error("Invalid username or password.");
    }

    const valid = await bcrypt.compare(args.password, user.passwordHash);
    if (!valid) {
      throw new Error("Invalid username or password.");
    }

    return { ok: true, username: user.username };
  },
});
