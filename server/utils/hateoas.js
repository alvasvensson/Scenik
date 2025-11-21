
function buildTagHateoas(tag){
    return {
        id: tag._id,
        name: tag.name,
        description: tag.description,
        _links:{
            self: { href: `/api/tags/${tag._id}` },
            posts: { href: `/api/tags/${tag._id}/posts` },
            collection: { href: `/api/tags` },
        }
    };

}

module.exports = { buildTagHateoas };

