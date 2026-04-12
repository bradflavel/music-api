# multi-stage build — first stage compiles TS, second stage runs the JS

# ---------- builder ----------
FROM node:22-alpine AS builder

WORKDIR /app

# install everything (including dev deps) so we can compile
# using "install" instead of "ci" so cross-platform optional deps resolve cleanly
COPY package*.json ./
RUN npm install

# generate the prisma client before compiling
COPY prisma ./prisma
COPY prisma.config.ts ./
RUN npx prisma generate

# now bring in the rest and build
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# ---------- runtime ----------
FROM node:22-alpine AS runtime

WORKDIR /app

ENV NODE_ENV=production

# only prod dependencies in the final image
COPY package*.json ./
RUN npm install --omit=dev

# copy compiled JS and prisma schema (for migrations at boot)
# the generated client lives in node_modules/@prisma/client from npm install
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma.config.ts ./
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma/client ./node_modules/@prisma/client

EXPOSE 3000

# run migrations on boot so the DB matches the schema, then start the server
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/server.js"]
