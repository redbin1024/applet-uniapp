const testsssToshopConfig ={
    appid:"wx69ea94f1b7b242c8",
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
const clientConfig ={
    clientId:"428a8310cd442757ae699df5d894f051",
    grantType:"xcx",
	tenantId: "194338"
}
//测试环境配置
const test = {
    //链接配置
    baseUrl: 'https://test-api.xiaodingdang1.com/', 
    // baseUrl: 'https://test.xiaodingdang1.com/api/', 
    // baseUrl: 'https://admin-api.xiaodingdang1.com/',
    // baseUrl: 'http://192.168.0.13:8080/',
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
    test,pro,clientConfig
  }
