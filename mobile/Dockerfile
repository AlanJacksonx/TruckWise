FROM node:lts

WORKDIR /app

# Copia os arquivos de configuração de pacotes primeiro
COPY package*.json ./

# Instala as dependências limpas e sem auditorias demoradas
RUN npm install --no-audit --no-fund

# Copia todo o restante do projeto
COPY . .

# Portas padrão que o Expo usa (Metro bundler e conexões LAN)
EXPOSE 8081 19000 19001 19002

# O host 'lan' permite que você abra o App no celular via Wi-Fi conectando ao Docker
CMD ["npx", "expo", "start", "--host", "lan"]
