# Command Line Shopping Cart

BTH012 Assignment 1, Part B. This Node.js program lists a small in-memory product catalog, accepts product IDs and quantities, and lets the shopper check out or quit.

## Run locally

Use the course template's dependencies. Node.js 24 works for the application, Vitest and ESLint.

```sh
npm ci
npm run tests
npm run start
```

Enter a product ID and a whole-number quantity to add an item. Type `checkout` at the product prompt to complete the purchase or `quit` to leave. The program merges repeated additions and deducts stock only at successful checkout. An empty checkout displays a message and returns to the product prompt.

## Run with Docker

The Dockerfile uses the public repository HTTPS clone URL by default. Set the build argument to an empty value to use the files in the local build context for previewing the project.

Run both commands from the repository root:

```sh
docker build --no-cache -t assignment1 .
docker run --rm -it assignment1
```

## Files

- `src/index.js` contains the sample catalog and starts the terminal application.
- `src/askQuestion.js` connects the CLI to Node.js readline.
- `src/cli.js` handles the product selection loop, messages and totals.
- `src/cart.js` handles additions, total calculation and checkout.
- `test/index.test.js` contains the Vitest tests and the terminal entry-point checks.

## Attribution

Based on the BTH012 course template by Per-Olof Bengtsson. AI tools assisted with development and preparation of the walkthrough.
