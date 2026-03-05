const { DataTypes } = require('sequelize');

module.exports = model;

function model(sequelize) {
    const attributes = {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        messageId: { type: DataTypes.INTEGER, allowNull: false },
        aiCategory: { type: DataTypes.STRING, allowNull: false }
    };

    return sequelize.define('MessageCategory', attributes, {
        timestamps: false
    });
}