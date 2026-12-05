await import('./server.mjs');

// The desktop host owns this pipe. Closing it also stops the local AI services.
process.stdin.resume();
process.stdin.once('end', () => process.emit('SIGTERM'));
