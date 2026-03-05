// suggestion/suggestion.controller.js
const express = require('express');
const router = express.Router();
const authorize = require('_middleware/authorize');
const service = require('./suggestion.service');

router.post('/', authorize(), submit);
router.get('/', authorize(), getAll);
router.post('/:id/reply', authorize(), generateReply);
router.post('/:id/save-reply', authorize(), saveReply); // New endpoint

module.exports = router;

async function submit(req, res, next) {
    try {
        const result = await service.submit(
            req.user.AccountId,
            req.body.messageText
        );
        res.json(result);
    } catch (err) {
        next(err);
    }
}

async function getAll(req, res, next) {
    try {
        const result = await service.getAll();
        res.json(result);
    } catch (err) {
        next(err);
    }
}

async function generateReply(req, res, next) {
    try {
        const result = await service.generateReply(req.params.id);
        res.json(result);
    } catch (err) {
        next(err);
    }
}

// New function to save reply
async function saveReply(req, res, next) {
    try {
        const result = await service.saveReply(req.params.id, req.body.reply);
        res.json({ success: true, message: 'Reply saved successfully' });
    } catch (err) {
        next(err);
    }
}