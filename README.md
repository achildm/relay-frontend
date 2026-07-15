## 项目概览
本项目主要功能为媒资后台管理系统，主要亮点有大文件断点续传、token无感刷新、RBAC用户鉴权
### 1.技术栈
vue+pinia+Element-Plus+scss+typescript
### 2.技术详述
- RBAC用户鉴权：本项目对用户权限进行了RBAC校验，包含按钮级、路由级、菜单级的校验过程
  + 按钮级：在用户登录时，将当前用户的permission存入pinia中，并在pinia中建立hasPermission对于登录用户的权限校验方式，之后自定义指令v-permission，将指令加至目标按钮之中，没有满足权限要求的用户的页面中将remove该按钮元素
  + 路由级：本项目使用router.beforeEach实现路由级权限校验，对于没有目标权限的用户将无法访问目标网页，指定访问目标网页也会跳转至其他页面
  + 菜单级：本项目还对页面侧边栏的显示进行权限校验。将全部菜单移至数组中，然后为每一个菜单项添加permission属性（即当前的登录用户需要拥有该权限才能看得到该菜单项），并根据用户权限与数组的filter方法过滤出满足条件的菜单项
  + 后端层面实现：
    * authentication：即token校验，包含无感刷新的流程
    * authorization：解析用户token->得到登录用户role->查询数据库得到该role对应的permission->授权至成功请求、没有则无法请求
- token无感刷新
