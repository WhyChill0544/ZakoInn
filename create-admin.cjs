// 仅在首次部署的空员工表中建立一个管理员。通过标准输入交给应用容器的 node 执行。
const db = require('./models/db')
const bcrypt = require('bcryptjs')
const { randomBytes } = require('node:crypto')

async function main() {
  const [rows] = await db.query('SELECT COUNT(*) AS total FROM employee')
  if (Number(rows[0].total) !== 0) throw new Error('员工表已有账号，已停止，不会重设密码')
  const password = randomBytes(18).toString('hex')
  const hash = await bcrypt.hash(password, 12)
  await db.execute(
    'INSERT INTO employee (emp_name, emp_post, emp_account, emp_pwd, entry_time) VALUES (?, ?, ?, ?, CURRENT_DATE)',
    ['管理员', 'admin', 'innadmin', hash]
  )
  console.log('账号 innadmin，初始密码 ' + password + '。请立即保存到密码管理器。')
}

main().catch(error => {
  console.error(error.message)
  process.exitCode = 1
}).finally(() => db.end())
