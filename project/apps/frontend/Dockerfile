FROM node:24-bookworm AS tauri-build

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    curl \
    file \
    libayatana-appindicator3-dev \
    libssl-dev \
    libwebkit2gtk-4.1-dev \
    libxdo-dev \
    librsvg2-dev \
    patchelf \
    wget \
  && rm -rf /var/lib/apt/lists/*

RUN curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs \
  | sh -s -- -y --profile minimal
ENV PATH="/root/.cargo/bin:${PATH}"

WORKDIR /workspace
COPY . .
RUN HUSKY=0 npm ci --workspace=@org/frontend
RUN npm run tauri --workspace=@org/frontend -- build

FROM alpine:3.21
COPY --from=tauri-build /workspace/apps/frontend/out /artifacts/static
COPY --from=tauri-build /workspace/apps/frontend/src-tauri/target/release/bundle /artifacts/tauri
CMD ["sh"]
