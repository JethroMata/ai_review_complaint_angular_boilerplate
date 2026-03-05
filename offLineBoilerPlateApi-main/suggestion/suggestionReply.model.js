    // suggestionReply.model.js
module.exports = model;

function model(sequelize, DataTypes) {
  const attributes = {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    suggestionId: { type: DataTypes.INTEGER, allowNull: false },
    replyText: { type: DataTypes.TEXT, allowNull: false }
  };

  return sequelize.define('SuggestionReply', attributes, {
    timestamps: false
  });
}