FROM node:24-bookworm-slim AS dependencies

WORKDIR /workspace
COPY . .
RUN npm ci --omit=dev

FROM node:24-bookworm-slim

WORKDIR /workspace
ENV NODE_ENV=production
ENV PORT=4000

COPY --from=dependencies /workspace/node_modules ./node_modules
COPY --from=dependencies /workspace/packages/types/package.json ./packages/types/package.json
COPY --from=dependencies /workspace/packages/types/dist ./packages/types/dist
COPY --from=dependencies /workspace/apps/backend/dist ./apps/backend/dist
COPY --from=dependencies /workspace/apps/backend/package.json ./apps/backend/dist/package.json
COPY --from=dependencies /workspace/apps/backend/dist/migrations ./migrations

EXPOSE 4000
CMD ["node", "apps/backend/dist/main.js"]
