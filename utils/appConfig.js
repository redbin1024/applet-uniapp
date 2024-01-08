const testsssToshopConfig ={
    appid:"",
    envVersion:"trial"
}

const testssToshopConfig ={
    appid:"",
    envVersion:"trial"
}

const test1ToshopConfig ={
    appid:"",
    envVersion:"trial"
}

const proToshopConfig ={
    appid:"",
    envVersion:"release"
}

const  grayToshopConfig ={
    appid:"",
    envVersion:"release"
}
//测试环境配置
const test = {
    //链接配置
    baseUrl: 'https://testsss.xlvren.com/bp/',
    BaseUrl: 'https://testsss.xlvren.com/',
    base_Url: 'https://testsss.xlvren.com/',
    toshopConfig:grayToshopConfig
  }
  //生产配置
  const pro = {
    //链接配置
    baseUrl: 'https://www.xlvren.com/bp/',
    BaseUrl: 'https://www.xlvren.com/',
    base_Url:'https://www.xlvren.com/',
    toshopConfig:grayToshopConfig
  }  
  export {
    test,pro
  }