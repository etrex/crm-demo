import { useContactsStore } from '../stores/contacts'
import { useCompaniesStore } from '../stores/companies'
import { useDealsStore } from '../stores/deals'
import { useTasksStore } from '../stores/tasks'
import { useActivitiesStore } from '../stores/activities'

const companyNames = ['台積電科技', '鴻海精密', '聯發科技', '中華電信', '富邦金控', '國泰人壽', '統一企業', '長榮海運']
const industries = ['科技', '製造', '電信', '金融', '保險', '食品', '物流', '零售']
const firstNames = ['志明', '美惠', '俊傑', '淑芬', '建宏', '雅婷', '家豪', '怡君', '宗翰', '佳蓉', '柏翰', '詩涵']
const lastNames = ['陳', '林', '黃', '張', '李', '王', '吳', '劉', '蔡', '楊']
const dealTitles = ['ERP系統導入', '雲端服務方案', '資安解決方案', '數位轉型專案', 'AI分析平台', '行動App開發', '物聯網方案', '大數據分析']

function randomPick(arr) { return arr[Math.floor(Math.random() * arr.length)] }
function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime())).toISOString().split('T')[0]
}

export function seedData() {
  const contactsStore = useContactsStore()
  const companiesStore = useCompaniesStore()
  const dealsStore = useDealsStore()
  const tasksStore = useTasksStore()
  const activitiesStore = useActivitiesStore()

  if (contactsStore.contacts.length > 0) return

  // Seed companies
  companyNames.forEach((name, i) => {
    companiesStore.addCompany({
      name,
      industry: industries[i],
      size: randomPick(['1-50', '51-200', '201-500', '500+']),
      website: `https://www.${name.toLowerCase().replace(/[^\w]/g, '')}.com.tw`,
      phone: `02-${String(Math.floor(Math.random() * 9000 + 1000))}-${String(Math.floor(Math.random() * 9000 + 1000))}`,
      address: `台北市${randomPick(['信義區', '大安區', '中山區', '松山區', '內湖區'])}${randomPick(['忠孝東路', '仁愛路', '信義路', '民生東路'])}${Math.floor(Math.random() * 500) + 1}號`,
    })
  })

  // Seed contacts
  for (let i = 0; i < 20; i++) {
    const lastName = randomPick(lastNames)
    const firstName = randomPick(firstNames)
    const company = randomPick(companiesStore.companies)
    contactsStore.addContact({
      name: lastName + firstName,
      email: `${firstName.toLowerCase()}@example.com`,
      phone: `09${String(Math.floor(Math.random() * 100000000)).padStart(8, '0')}`,
      companyId: company.id,
      companyName: company.name,
      position: randomPick(['總經理', '副總經理', '經理', '主任', '工程師', '業務經理', '行銷主管', '採購經理']),
      status: randomPick(['active', 'inactive', 'lead']),
      tags: [randomPick(['VIP', '重點客戶', '新客戶', '老客戶'])],
      notes: '',
    })
  }

  // Seed deals
  const stages = ['lead', 'qualified', 'proposal', 'negotiation', 'closed_won', 'closed_lost']
  for (let i = 0; i < 15; i++) {
    const contact = randomPick(contactsStore.contacts)
    dealsStore.addDeal({
      title: `${contact.companyName} - ${randomPick(dealTitles)}`,
      value: Math.floor(Math.random() * 5000000 + 100000),
      stage: randomPick(stages),
      contactId: contact.id,
      contactName: contact.name,
      companyId: contact.companyId,
      companyName: contact.companyName,
      probability: Math.floor(Math.random() * 100),
      expectedCloseDate: randomDate(new Date(), new Date(Date.now() + 180 * 86400000)),
      notes: '',
    })
  }

  // Seed tasks
  const taskTitles = ['跟進客戶需求', '準備提案簡報', '安排會議', '發送報價單', '確認合約細節', '產品展示', '技術評估', '拜訪客戶']
  for (let i = 0; i < 12; i++) {
    const contact = randomPick(contactsStore.contacts)
    tasksStore.addTask({
      title: randomPick(taskTitles),
      description: `與 ${contact.name} 相關的任務`,
      priority: randomPick(['high', 'medium', 'low']),
      status: randomPick(['pending', 'in_progress', 'completed']),
      dueDate: randomDate(new Date(Date.now() - 7 * 86400000), new Date(Date.now() + 30 * 86400000)),
      contactId: contact.id,
      contactName: contact.name,
    })
  }

  // Seed activities
  const activityTypes = ['call', 'email', 'meeting', 'note']
  const activityDescs = ['撥打電話給客戶', '發送電子郵件', '進行線上會議', '新增備註', '更新商機狀態', '完成任務']
  for (let i = 0; i < 20; i++) {
    const contact = randomPick(contactsStore.contacts)
    activitiesStore.addActivity({
      type: randomPick(activityTypes),
      description: randomPick(activityDescs),
      entityType: 'contact',
      entityId: contact.id,
      entityName: contact.name,
    })
  }
}
