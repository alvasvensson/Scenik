const Tag = require('../../models/tag');
const { buildTagHateoas } = require("../../utils/hateoas");

//get all tags
exports.getAllTags = async (req, res) => {
    try {
        const tags = await Tag.find();

        res.json({
            count: tags.length,
            _links: {
                self: { href: "/tags" },
            },
            _embedded: {
                tags: tags.map(tag => buildTagHateoas(tag))
            }
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

//get individual tag
exports.getTag = async (req, res) => {
    try {
        const tag = await Tag.findById(req.params.id);
        if (!tag) {
            return res.status(404).json({ message: 'Tag not found' });
        }
        return res.json(tag);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};