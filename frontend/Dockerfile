# Build stage
FROM node:18 AS build

WORKDIR /app
COPY package.json ./
COPY package-lock.json ./
RUN npm install
COPY . ./
RUN npm run build


FROM node:18-alpine
WORKDIR /app

# Copy built files from build stage
COPY --from=build /app/dist ./dist

# Install serve globally
RUN npm install -g serve

# Expose port
EXPOSE 3000

# Start the application with serve
CMD ["serve", "-s", "dist", "-l", "3000"]
