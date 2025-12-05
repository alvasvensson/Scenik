const express = require('express');
const router = express.Router();
const tagController = require('../../controllers/v2/tag.controller');
const { requireAuth } = require('../../authentication/auth.middleware');

router.use(requireAuth);

router.get('/', tagController.getAllTags);
router.get('/:id', tagController.getTag);


module.exports = router;