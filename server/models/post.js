const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const PostSchema = new Schema({
    title: { type: String, required: true },
    description: { type: String, required: true},
    location:{
        type: {
            type: String,
            enum: ["Point"],
            default: "Point"
        },
        coordinates: { 
            type: [Number], //longitude, latitude
            required: true
        } 
    },
    images: [{ type: String, required: false }],
    made_by: { type:mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    liked_by: { type: [{type:mongoose.Schema.Types.ObjectId, ref: 'User'}], required: true, default:[]},
    tags: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Tag' }]
    },
    { timestamps: true } 
);

PostSchema.virtual("likes").get(function() {
    return this.liked_by ? this.liked_by.length : 0; // returns number of likes 
})

module.exports = mongoose.model("Post", PostSchema);