import app from "./app";
// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    process.exit(1);
});
// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});
const PORT = Number(process.env.PORT) || 3000;
try {
    const server = app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server running on http://localhost:${PORT}`);
        console.log(`Server is listening and ready to accept connections`);
    });
    // Handle server errors
    server.on('error', (error) => {
        if (error.syscall !== 'listen') {
            throw error;
        }
        const bind = typeof PORT === 'string' ? 'Pipe ' + PORT : 'Port ' + PORT;
        switch (error.code) {
            case 'EACCES':
                console.error(bind + ' requires elevated privileges');
                process.exit(1);
                break;
            case 'EADDRINUSE':
                console.error(bind + ' is already in use');
                process.exit(1);
                break;
            default:
                throw error;
        }
    });
    // Keep the process alive
    process.on('SIGTERM', () => {
        console.log('SIGTERM received, closing server...');
        server.close(() => {
            console.log('Process terminated');
            process.exit(0);
        });
    });
    process.on('SIGINT', () => {
        console.log('SIGINT received, closing server...');
        server.close(() => {
            console.log('Process terminated');
            process.exit(0);
        });
    });
    // Log when server closes
    server.on('close', () => {
        console.log('Server closed');
    });
    console.log('Server setup complete, process should stay alive');
}
catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
}
