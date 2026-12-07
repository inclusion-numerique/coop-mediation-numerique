FROM node:24.22.2-slim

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

COPY --chown=node:node private-static ./private-static

COPY --chown=node:node .next/static ./.next/static

COPY --chown=node:node dist/run-job.cjs ./run-job.cjs

COPY --chmod=755 docker/web/entrypoint.sh /app/entrypoint.sh

USER node

EXPOSE $PORT

ENTRYPOINT ["dumb-init", "--", "/app/entrypoint.sh"]

CMD ["node", "./server.js"]
