var sessionStore = require("../middleware/sessionStore");

var admin = {
    id: 0,
    username = process.env.SUPER_USER,
    password = process.env.password,
    nickname = 'Zako'
}

function login(username, password) {

    if (!username || !password) {
        return res.status(400).json({
            code: 400,
            message: '账号和密码不能为空'
        });
    }

    if (username !== admin.username || password !== admin.password) {
        return res.status(401).json({
            code: 401,
            message: '账号或密码错误'
        });
    }

    var user = {
        id: admin.id,
        username: admin.username,
        nickname: admin.nickname
    };

    return res.json({
        code: 200,
        message: 'login success!',
        data: {
            token: sessionStore.createSession(user),
            user: user
        }
    });
}

module.exports = {
    login: login
};
