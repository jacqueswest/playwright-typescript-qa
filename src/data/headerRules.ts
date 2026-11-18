const jsonResponseHeaders = {
  "Content-Type": {
    pattern: /^application\/json(?:\s*;|$)/i,
  },

  "Content-Length": {
    pattern: /^\d+$/,
    required: false,
  },
};

const noCacheHeaders = {
  "Cache-Control": {
    contains: "no-store",
  },
};

export = {
  jsonResponseHeaders,
  noCacheHeaders,
};