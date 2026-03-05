const express = require('express');
const router = express.Router();
const authorize = require('_middleware/authorize');
const Role = require('_helpers/role');
const service = require('./complaint.service');

router.post('/', authorize(), submit);
router.get('/', authorize(Role.Admin), getAll);
router.put('/:id', authorize(Role.Admin));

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

