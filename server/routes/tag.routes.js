const express = require('express');
const router = express.Router();
const tagController = require('../controllers/tag.controller');

//get all existing tags 
router.get('/', tagController.getAllTags);
router.get('/:id', tagController.getTag);


module.exports = router;