const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const CommentSchema = new Schema({
    post: { type: Schema.Types.ObjectId, ref: "Post", required: true }, //comment needs a post, weak entity
    user: { type: Schema.Types.ObjectId, ref: "User" },
    text: { type: String, required: true},
    createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Comment", CommentSchema);