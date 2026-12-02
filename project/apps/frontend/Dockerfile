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
RUN npm ci
RUN npm run tauri --workspace=@org/frontend -- build
RUN mkdir -p /artifacts/packages \
  && find /workspace/apps/frontend/src-tauri/target/release/bundle -type f \
    \( -name '*.deb' -o -name '*.rpm' -o -name '*.AppImage' \) \
    -exec cp -t /artifacts/packages -- {} + \
  && test -n "$(find /artifacts/packages -type f -print -quit)"

FROM alpine:3.21
COPY --from=tauri-build /artifacts/packages /artifacts/packages
CMD ["sh"]
