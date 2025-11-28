const express = require('express');
const router = express.Router();
const tagController = require('../../controllers/v2/tag.controller');


router.get('/', tagController.getAllTags);
router.get('/:id', tagController.getTag);


module.exports = router;