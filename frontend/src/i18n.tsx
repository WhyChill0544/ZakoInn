export type LanguageKey = 'zh-CN' | 'en-US'

// 语言下拉框只保留课程项目当前实际维护的两种语言。
export const languageOptions: { value: LanguageKey; label: string }[] = [
  { value: 'zh-CN', label: '简体中文' },
  { value: 'en-US', label: 'English' },
]

export function chooseText(language: LanguageKey, chinese: string, english: string) {
  return language === 'en-US' ? english : chinese
}
