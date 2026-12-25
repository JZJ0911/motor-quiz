# 小江刷题

这是电机与拖动和 PLC 的在线刷题中心。两门科目题库、错题、收藏和练习记录相互独立。

## 在线地址

- 刷题页面：`https://jzj0911.github.io/motor-quiz/`
- 管理后台：`https://jzj0911.github.io/motor-quiz/admin.html`

## 在线练习记录

学员打开刷题页面后，浏览器会生成一个匿名使用者标识。开始练习、每道题提交和完成统计会通过 Supabase Edge Function 写入 `quiz_sessions` 与 `quiz_answers`。题目本身仍然保留在前端，浏览器离线时不会影响本地刷题。

## 管理员登录

管理后台使用 Supabase Auth 邮箱和密码登录。登录用户需要在 Supabase Auth 的用户资料 `app_metadata` 中设置：

```json
{"role":"admin"}
```

没有这个角色的账号会被拒绝读取练习数据。

## 部署说明

GitHub Pages 发布 `index.html` 和 `admin.html`。Supabase 项目中启用了 `quiz-track` 和 `quiz-admin` 两个 Edge Function，项目 ID 为 `cjrxaqgifdpvbjmajjmd`。

