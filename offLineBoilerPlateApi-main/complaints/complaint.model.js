const { DataTypes } = require('sequelize');

module.exports = model;

function model(sequelize) {
    const attributes = {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        userId: { type: DataTypes.INTEGER, allowNull: false },
        messageText: { type: DataTypes.TEXT, allowNull: false },
        created: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
    };

    return sequelize.define('Message', attributes, {
        timestamps: false
    });
}