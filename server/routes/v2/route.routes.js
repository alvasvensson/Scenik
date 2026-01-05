const express = require('express');
const router = express.Router();
const routeController = require("../../controllers/v2/route.controller.js");


router.post("/", routeController.getRoute);

module.exports = router;
