# Build stage
FROM node:22-alpine3.21 AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Production stage
FROM node:22-alpine3.21 AS runner

WORKDIR /app

# Set to production
ENV NODE_ENV=production
# Explicitly tell Next.js to bind to all interfaces
ENV BUILD_STANDALONE=true
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

# Copy necessary files from builder
COPY --from=builder /app/next.config.ts ./
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# Expose the port
EXPOSE 3000

# Start the application - use HOST=0.0.0.0 explicitly
CMD ["node", "server.js"] 