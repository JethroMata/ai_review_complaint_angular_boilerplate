const { DataTypes } = require('sequelize');

module.exports = model;

function model(sequelize) {
    return sequelize.define('Suggestion', {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        userId: { type: DataTypes.INTEGER, allowNull: false },
        messageText: { type: DataTypes.TEXT, allowNull: false },
        aiReply: { type: DataTypes.TEXT },
        created: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
    }, {
        timestamps: false
    });
}