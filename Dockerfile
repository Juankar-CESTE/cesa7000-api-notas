# Dockerfile: receta para construir la imagen de la API de notas.
# Cada instrucción crea una capa; Docker reutiliza de la caché las capas que no cambian.

# Imagen base: Node 24 sobre Alpine (pequeña). La versión fija hace el build reproducible.
FROM node:24-alpine

# Carpeta de trabajo dentro del contenedor.
WORKDIR /app

# Primero los ficheros de dependencias: mientras no cambien, la capa de npm ci se toma de la caché.
COPY package*.json ./

# npm ci instala exactamente lo que fija package-lock.json. --omit=dev deja fuera Jest y jest-junit.
RUN npm ci --omit=dev

# Código de la aplicación. Los tests no se copian (también lo excluye .dockerignore).
COPY src ./src

# Se ejecuta como el usuario "node" (sin privilegios) en vez de root.
USER node

# Documenta el puerto; el mapeo real lo hace -p al ejecutar el contenedor.
EXPOSE 3000

# Arranca el servidor, que escucha en el puerto 3000.
CMD ["node", "src/server.js"]
