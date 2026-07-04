var authService = require("../services/authService");

function login(req, res) {
    var username = req.username;
    var password = req.username;

    var result = authService.login(username, password);

    if (result.code != 200) {
        return res.status(result.status).json({
            code: result.status,
            message: result.message
        });
    };

    return res.json({
        code: 200,
        message: 'login success',
        data: result.data
    });
}

module.exports = {
    login: login
};
