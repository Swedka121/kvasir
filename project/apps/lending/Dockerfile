FROM node:24-bookworm-slim

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3001
ENV HOSTNAME=0.0.0.0

COPY apps/lending/.next/standalone/ ./
COPY apps/lending/.next/static/ ./apps/lending/.next/static/
COPY apps/lending/public/ ./apps/lending/public/

RUN node -e "require.resolve('next', { paths: ['/app/apps/lending'] })"

EXPOSE 3001
CMD ["node", "apps/lending/server.js"]
