import { S01, S02 } from '../slides/Opening'
import { S03, S04, S05 } from '../slides/Sdg'
import { S06, S07, S08, S09, S10, S11 } from '../slides/Problem'
import { S12, S13, S14, S15 } from '../slides/Action'
import { S16, S17, S18 } from '../slides/Conclusion'
import { S19, S20, S21, S22 } from '../slides/Closing'
import { NOTES } from '../data/content'

const def = (id, sec, title, Comp, map) => ({ id, sec, title, Comp, map, notes: NOTES[id] })

export const SLIDES = [
  def('s01', 'intro', '封面：小島嶼、大海洋的十字路口', S01, { preset: 'cover' }),
  def('s02', 'intro', '簡報大綱：四個核心提問', S02, { preset: 'globeDim', hide: true }),
  def('s03', 'sdg', 'SDG 14 的條文與十項核心目標', S03, { preset: 'globeDim', hide: true }),
  def('s04', 'sdg', '聯合國的具體行動：從倡議走向法律約束', S04, { preset: 'globeDim', hide: true }),
  def('s05', 'sdg', '全球進展的落差：承諾很漂亮，執行很骨感', S05, { preset: 'globeDim', hide: true }),
  def('s06', 'problem', '國家概況：小島嶼、大海洋', S06, { seq: 's06' }),
  def('s07', 'problem', '問題的歷史：bul 到 80% 禁漁', S07, { preset: 'eezHero' }),
  def('s08', 'problem', '環境層面：五重壓力', S08, { seq: 's08' }),
  def('s09', 'problem', '經濟層面：觀光一柱擎天', S09, { preset: 'eezDim', hide: true }),
  def('s10', 'problem', '社會層面：保護了遠洋，壓力卻回到餐桌', S10, { preset: 'eezDim', hide: true }),
  def('s11', 'problem', '政治層面：中央、十六州與大國角力的夾縫', S11, { seq: 's11' }),
  def('s12', 'action', '行動方案：法律 × 空間 × 財務的三層組合拳', S12, { preset: 'eezDim', hide: true }),
  def('s13', 'action', 'SWOT × TOWS：扛大國責任的小國口袋', S13, { preset: 'eezDim', hide: true }),
  def('s14', 'action', '四大核心困境：設計與執行之間的落差', S14, { preset: 'eezDim', hide: true }),
  def('s15', 'action', '公正轉型：三條路，三道紅線', S15, { preset: 'eezDim', hide: true }),
  def('s16', 'conclusion', '四個洞察：再高的立法，也頂不住氣候天花板', S16, { preset: 'eezDim', hide: true }),
  def('s17', 'conclusion', '政策建議（一）對內：守住底線，把錢導回餐桌', S17, { preset: 'eezDim', hide: true }),
  def('s18', 'conclusion', '政策建議（二）對外：善用籌碼，把資源換回島上', S18, { preset: 'eezDim', hide: true }),
  def('s19', 'refs', '參考文獻（一）', S19, { preset: 'refsDim', hide: true }),
  def('s20', 'refs', '參考文獻（二）', S20, { preset: 'refsDim', hide: true }),
  def('s21', 'team', '團隊分工表', S21, { preset: 'refsDim', hide: true }),
  def('s22', 'team', '結尾：簡報完畢・敬請指教', S22, { preset: 'closing' }),
]