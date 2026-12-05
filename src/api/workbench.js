import { apiRequest, endpoints } from './client.js'

export async function getNursingCustomers(momName) {
  return (await apiRequest(endpoints.getNurseList, { data: { momName } })).data || []
}

export async function getNursingStats() {
  return (await apiRequest(endpoints.getCareTopInfo)).data
}

export async function getBirthdayTemplate() {
  const { data } = await apiRequest(endpoints.getTemplateByType, { data: { type: 'birthday' } })
  return data?.templateId || ''
}

export async function getCustomersByTag(customerTagId, pageNum, pageSize) {
  return apiRequest(endpoints.allPage, {
    data: { pageNum, pageSize, ...(customerTagId ? { customerTagId } : {}) },
  })
}
