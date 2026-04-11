import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../config/db";
import { config } from "../config/env";

function generateTokens(userId: string) {
  const accessToken = jwt.sign({ userId }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn as any,
  });

  const refreshToken = jwt.sign({ userId }, config.jwtRefreshSecret, {
    expiresIn: config.jwtRefreshExpiresIn as any,
  });

  return { accessToken, refreshToken };
}

export const register = async (email: string, password: string) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    const error = new Error("Email already in use");
    (error as any).statusCode = 409;
    throw error;
  }

  // 12 rounds is plenty for now
  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: { email, password: hashedPassword },
  });

  const tokens = generateTokens(user.id);

  return {
    user: { id: user.id, email: user.email },
    ...tokens,
  };
};

export const login = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({ where: { email } });

  // generic message so we don't leak whether the email exists
  if (!user) {
    const error = new Error("Invalid credentials");
    (error as any).statusCode = 401;
    throw error;
  }

  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) {
    const error = new Error("Invalid credentials");
    (error as any).statusCode = 401;
    throw error;
  }

  const tokens = generateTokens(user.id);

  return {
    user: { id: user.id, email: user.email },
    ...tokens,
  };
};

export const refresh = async (refreshToken: string) => {
  try {
    const decoded = jwt.verify(refreshToken, config.jwtRefreshSecret) as {
      userId: string;
    };

    // make sure the user still exists
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });

    if (!user) {
      const error = new Error("Invalid refresh token");
      (error as any).statusCode = 401;
      throw error;
    }

    const tokens = generateTokens(user.id);

    return {
      user: { id: user.id, email: user.email },
      ...tokens,
    };
  } catch (error: any) {
    // jwt.verify throws if the token is expired or tampered with
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      const err = new Error("Invalid refresh token");
      (err as any).statusCode = 401;
      throw err;
    }
    throw error;
  }
};
