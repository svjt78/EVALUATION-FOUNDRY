FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application
COPY . .

# Expose port
EXPOSE 3005

# Command will be overridden by docker-compose for hot reload
CMD ["npm", "run", "dev"]
