/*
 * @Author: liy54 liy@54mingyuanyun.com
 * @Date: 2025-10-04 16:27:53
 * @LastEditors: liy54 liy@54mingyuanyun.com
 * @LastEditTime: 2025-10-04 16:39:57
 * @FilePath: /vue-chatgpt-eva/service/src/middleware/auth.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import {isNotEmptyString} from '../utils/is'
const auth = async (req,res,next) => {
    const AUTH_SECRET_KEY = process.env.AUTH_SECRET_KEY
    if(isNotEmptyString(AUTH_SECRET_KEY)){
        try{
            const Authorization = req.header('Authorization')
            if(!Authorization || Authorization.replace('Bearer ','').trim() != AUTH_SECRET_KEY.trim()){
                throw new Error('Error: 无访问权限 | No access rights')
            }
        }
        catch(error){
            // ?? 是空值合并运算符,返回第一个不是 null 或 undefined 的操作数
            // 左侧操作数 ?? 右侧操作数
            // || 过滤 false 0 null undefined NaN ，?? 只过滤null和undefined
            res.send({status:'Unauthorized',message:error.message ?? 'please authenticate',data:null})
        }
    }else{
        next()
    }
}

export {auth}