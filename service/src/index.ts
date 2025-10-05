/*
 * @Author: liy54 liy@54mingyuanyun.com
 * @Date: 2025-09-21 13:42:20
 * @LastEditors: liy54 liy@54mingyuanyun.com
 * @LastEditTime: 2025-10-04 20:54:42
 * @FilePath: /vue-chatgpt-eva/service/src/index.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import express from 'express'
import type {RequestProps} from './type'
import type {ChatMessage} from './chatgpt'
import {isNotEmptyString} from './utils/is'
import {currentModel, chatConfig, chatReplyProcess } from './chatgpt'
import { auth } from './middleware/auth'
import { limiter } from './middleware/limter'
const app = express()
const router = express.Router()


// 静态资源
app.use(express.static('public'))
// header中匹配的类型为json
app.use(express.json())


// cors
// 开发时需要针对性处理
app.all('*',(_,res,next) => {
    res.header('Access-Control-Allow-Origin', '*')
    res.header('Access-Control-Allow-Headers', 'authorization, Content-Type')
    res.header('Access-Control-Allow-Methods', '*')
    next();
})
// 会话 
router.post('/chat-process',[auth, limiter], async(req, res) =>{
    // 返回的数据是流式的 SSE
    res.setHeader('Content-type','application/event-stream')
    /***
     * prompt:用户发送的信息
     * lastContext： 上下文的ID
     * temperature：ai生成的
     * top_p：最可能返回的
     * systemMessage: 个人信息
     * process: 会话返回的内容
     */
    try{
        const {prompt, options = {}, systemMessage, temperature, top_p} = req.body as RequestProps
        let firstChunk = true 
        // 调接口 直接调chatgpt的发信息接口
        await chatReplyProcess({
            message: prompt,
            lastContext: options,
            process:(chat:ChatMessage) => {
                res.write(firstChunk? JSON.stringify(chat) : `\n${JSON.stringify(chat)}`)
                firstChunk = false
            },
            systemMessage,
            temperature,
            top_p
        })
        
    }
    catch(error){
        res.write(JSON.stringify(error))
    }
    finally{
        res.end()
    }
})
// 获取配置信息
router.post('/config', auth, async (req,res) => {
    try{
        const response = await chatConfig()
        res.send(response)
    }catch(error){
        res.send(error)
    }
})

// 会话有效期
router.post('/session', async (req,res) => {
    try{
        const AUTH_SECRET_KEY = process.env.AUTH_SECRET_KEY;
        const hasAuth  = isNotEmptyString(AUTH_SECRET_KEY)
        res.send({status:'success', message:'', data: {auth: hasAuth,  model:currentModel()}})
    }catch(error){
        res.send({ status: 'Fail', message: error.message, data: null })
    }
})

// 认证
// node端报错都是通过try...catch监听
// req -> header cookie router -> (req,res) -> handle res 
router.post('/verify',async (req,res) => {
    try{
        const {token} = req.body as {token: string}

        if(!token) throw new Error('Secret key is empty')

        if(process.env.AUTH_SECRET_KEY !== token)
            throw new Error('密钥无效 | Secret key is invalid')

        res.send({status:'success', message:'verify successfully', data: null})
    }catch(error){
        res.send({status:'fail', message:error.message, data: null})
    }
})

app.use('', router)
app.use('/api',router)
app.set('trust proxt', 1)

app.listen(3002, () => globalThis.console.log('server is running'))