FROM public.ecr.aws/docker/library/node:23

WORKDIR /app

# Set the default to the HTTPS clone URL of the public assignment repository before submission.
ARG REPOSITORY_URL="https://github.com/nyix999/bth012-shopping-cart.git"
COPY package.json /local/package.json
COPY src/ /local/src/
RUN if [ -n "$REPOSITORY_URL" ]; then \
      git clone --depth 1 "$REPOSITORY_URL" .; \
    else \
      cp /local/package.json . && cp -R /local/src .; \
    fi

ENTRYPOINT ["node", "src/index.js"]
