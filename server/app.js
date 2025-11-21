var express = require('express');
var mongoose = require('mongoose');
var morgan = require('morgan');
var path = require('path');
var cors = require('cors');
var history = require('connect-history-api-fallback');
require("dotenv").config();


// This makes sure there is an admin and creates one if none exist. This should only run on server start.
async function ensureAdminExists() {
    const User = require('./models/user'); 
    const { hashPassword } = require('./authentication/authentication-helper');

    const admin = await User.findOne({ isAdmin: true });
    if (admin) {
        console.log("Admin already exists");
        return;
    }

    const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin";
    const ADMIN_DISPLAY = process.env.ADMIN_DISPLAY_NAME || "Admin";

    const hashed = await hashPassword(ADMIN_PASSWORD);

    const newAdmin = await User.create({
        username: ADMIN_USERNAME,
        password: hashed,
        display_name: ADMIN_DISPLAY,
        isAdmin: true
    });

    console.log("Created default admin:", newAdmin.username);
}


// Route variables
var userRoutes = require('./routes/user.routes.js');
var postRoutes = require('./routes/postRoutes');
<<<<<<< HEAD
var tagRoutes = require('./routes/tag.routes.js');
=======
var adminRoutes = require('./routes/admin.routes');
>>>>>>> origin/master

// Variables
var mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/animalDevelopmentDB';
var port = process.env.PORT || 3000;


// Connect to MongoDB
mongoose.connect(mongoURI).catch(function(err) {
    console.error(`Failed to connect to MongoDB with URI: ${mongoURI}`);
    console.error(err.stack);
    process.exit(1);
}).then(async function() {
    console.log(`Connected to MongoDB with URI: ${mongoURI}`);
    await ensureAdminExists();
});


// Create Express app
var app = express();
// Parse requests of content-type 'application/json'
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
// HTTP request logger
app.use(morgan('dev'));
// Enable cross-origin resource sharing for frontend must be registered before api
app.options('*', cors());
app.use(cors());

// Import routes
app.get('/api', function(req, res) {
    res.json({'message': 'Welcome to your DIT342 backend ExpressJS project!'});
});

// Mount routes
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);
<<<<<<< HEAD
app.use('/api/tags', tagRoutes);
=======
app.use('/api/admin', adminRoutes);
>>>>>>> origin/master

// Catch all non-error handler for api (i.e., 404 Not Found)
app.use('/api/*', function (req, res) {
    res.status(404).json({ 'message': 'Not Found' });
});

// Configuration for serving frontend in production mode
// Support Vuejs HTML 5 history mode
app.use(history());
// Serve static assets
var root = path.normalize(__dirname + '/..');
var client = path.join(root, 'client', 'dist');
app.use(express.static(client));

// Error handler (i.e., when exception is thrown) must be registered last
var env = app.get('env');
// eslint-disable-next-line no-unused-vars
app.use(function(err, req, res, next) {
    console.error(err.stack);
    var err_res = {
        'message': err.message,
        'error': {}
    };
    if (env === 'development') {
        // Return sensitive stack trace only in dev mode
        err_res['error'] = err.stack;
    }
    res.status(err.status || 500);
    res.json(err_res);
});


app.listen(port, function(err) {
    if (err) throw err;
    console.log(`Express server listening on port ${port}, in ${env} mode`);
    console.log(`Backend: http://localhost:${port}/api/`);
    console.log(`Frontend (production): http://localhost:${port}/`);
});

module.exports = app;
