// Endpoint heartbeat
module.exports = async (router) => {
    router.get('/heartbeat', (req, res) => {
        res.json({
            alive: true,
            timestamp: new Date(),
            mensaje: 'I am alive!',
        });
    });
};
