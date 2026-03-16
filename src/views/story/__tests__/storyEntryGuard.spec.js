import { describe, expect, it } from 'vitest'

import { createStoryQuizEntryState } from '../storyEntryGuard'

describe('story quiz entry guard', () => {
  it('keeps the entry open when the quiz module is available', () => {
    expect(createStoryQuizEntryState(['hero', 'quiz'])).toEqual({
      blocked: false,
      buttonLabel: 'AI 寻茶',
      helperText: ''
    })
  })

  it('returns a blocked state when the quiz module is unavailable', () => {
    expect(createStoryQuizEntryState(['hero'])).toEqual({
      blocked: true,
      buttonLabel: '问卷模块暂未开放',
      helperText: '当前品牌尚未开放问卷模块，可先返回品牌首页体验其他已开放内容。'
    })
  })
})
