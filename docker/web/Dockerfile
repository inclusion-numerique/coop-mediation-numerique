FROM node:26.15.1-slim@sha256:a74d637856659a6f5bb7e8e815a0c9c0be1901711ae0d0279c1e8a53e8d0c27e

WORKDIR /app

RUN apt-get update \
 && apt-get install -y --no-install-recommends dumb-init autossh openssh-client \
 && rm -rf /var/lib/apt/lists/*

ENV PORT=8080
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME="0.0.0.0"

COPY --chown=node:node .next/standalone .

COPY --chown=node:node public ./public

COPY --chown=node:node .next/static ./.next/static

COPY --chown=node:node dist/run-job.cjs ./run-job.cjs

COPY --chmod=755 docker/web/entrypoint.sh /app/entrypoint.sh

USER node

EXPOSE $PORT

ENTRYPOINT ["dumb-init", "--", "/app/entrypoint.sh"]

CMD ["node", "./server.js"]
