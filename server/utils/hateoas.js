
function buildTagHateoas(tag){
    return {
        id: tag._id,
        name: tag.name,
        description: tag.description,
        _links:{
            self: { href: `/api/tags/${tag._id}` },
            collection: { href: `/api/tags` },
        }
    };

}

module.exports = { buildTagHateoas };

