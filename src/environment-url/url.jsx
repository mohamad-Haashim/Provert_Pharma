

const BASE_URL = "https://hermonsolutions.com/clients/provet/uat-api/";
// const BASE_URL = "https://3163-2401-4900-2600-e943-b0da-176c-f680-6c43.ngrok-free.app/provet/api/"
const state_URL ="https://hermonsolutions.com/clients/provet/uat-api/dosage_calc/"
// const state_URL ="http://192.168.0.104/provet/api/dosage_calc/"
//uat-api
export const ENDPOINTS = {
    
    newsList: `${BASE_URL}news_event/list`,
    login: `${BASE_URL}login`, // Added login URL
    register: `${BASE_URL}register/user`,
    verifyEmail: `${BASE_URL}register/verifyOtp`,
    categoryList: `${BASE_URL}category/list`,
    subcategoryList: `${BASE_URL}sub_category/list`,
    register: `${BASE_URL}register/user`,
    verifyEmail: `${BASE_URL}register/verifyOtp`,
    resendOtp: `${BASE_URL}register/resendOtp`,
    productList: `${BASE_URL}product/list`,
    filterList: `${BASE_URL}product/productTypeList`,
    productDetails: `${BASE_URL}product/get/`,
    productDownload: `${BASE_URL}product/download`, 
    userDetails: `${BASE_URL}user/get/`,
    resetPassword: `${BASE_URL}user/changePassword`,
    logout: `${BASE_URL}logout`, 
    forgotPassword: `${BASE_URL}login/forgotPassword`,
    updateName: `${BASE_URL}user/update`,
    updatePhone: `${BASE_URL}user/changeNumber`,
    changeEmail: `${BASE_URL}user/sendOtp`,
    verifyOtp: `${BASE_URL}user/verifyOtp`,
    newEmail: `${BASE_URL}user/changeEmail`,

    profileUpload: `${BASE_URL}image/user/insert`,
    profileUpdate: `${BASE_URL}image/user/update`,

    speciesList:`${state_URL}speciesList`,
    productNameList:`${state_URL}productNameList`,
    routeOfAdmList:`${state_URL}routeOfAdmList`,
    maximumDosageList:`${state_URL}maximumDosageList`,
    brandList:`${state_URL}brandList`,

};