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
- token无感刷新：使用accessToken（at）和refreshToken（rt）实现无感刷新
  + 主要功能：优化用户体验，防止用户频繁跳转至登录页重新登录，提升用户信息安全，at暴露面大，rt暴露面小，at暴露之后hacker使用时间短
  + 主要思路：用户每次发送请求时，加上用户当前at，at校验成功则直接请求成功，在响应拦截器中拦截401状态码（意为token过期），拦截之后使用用户的rt发送refresh请求重新获得用户的at与rt，重新校验获得的at，通过即放行，没通过则不再重试（使用declare module为InternalAxiosRequestConfig，即请求的config属性添加_retry属性，初始值为false，重试时改为true）
  + 优化点：
    * at不存在localStorage中，仅通过内存存储，随着请求发送至后端
    * rt应该存在于cookie中，并设立HttpOnly，杜绝XSS攻击（防止js注入通过localStorage.getItem获取rt），而https密文传输将cookie设立为密文，使得hacker无法通过抓包直接获取rt，提升用户数据安全性
- 大文件断点续传：对于大小比较大的文件进行断点上传，支持暂停与重试上传文件
  + worker pool并发控制：手写并发池控制分片上传的最大并发数为4
  + 使用Web Worker创建子线程，利用子线程完成大文件的哈希计算工作，防止主线程阻塞
  + 使用增量哈希的方式计算大文件哈希值，防止大文件计算哈希时占满内存
  + 基于hash做出秒传与续传判断
